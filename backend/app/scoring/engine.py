from __future__ import annotations

import re
from datetime import datetime, timezone
from statistics import mean
from uuid import uuid4

from app.schemas import (
    CrossExaminationAssessment,
    CrossExaminationQuestion,
    DaubertFactorScore,
    DimensionScore,
    EvaluationResult,
    ForensicCaseInput,
    RiskLevel,
)
from app.scoring.explainability import assess_explainability
from app.scoring.readability import assess_readability


DIMENSION_WEIGHTS: dict[str, float] = {
    "testability": 0.11,
    "explainability": 0.12,
    "transparency": 0.1,
    "error_rate_disclosure": 0.12,
    "reproducibility": 0.1,
    "scientific_validity": 0.1,
    "methodological_clarity": 0.1,
    "peer_review_support": 0.08,
    "bias_risk_control": 0.08,
    "confidence_calibration": 0.09,
}

DIMENSION_LABELS = {
    "testability": "Testability",
    "explainability": "Explainability",
    "transparency": "Transparency",
    "error_rate_disclosure": "Error Rate Disclosure",
    "reproducibility": "Reproducibility",
    "scientific_validity": "Scientific Validity",
    "methodological_clarity": "Methodological Clarity",
    "peer_review_support": "Peer Review Support",
    "bias_risk_control": "Bias Risk Control",
    "confidence_calibration": "Confidence Calibration",
}

KEYWORDS = {
    "testability": ["testable", "controlled", "experiment", "validation", "validation study", "validation comparisons", "replicate", "known outcome", "measurable", "sensitivity analysis"],
    "transparency": ["model version", "threshold", "preprocessing", "feature", "training", "input", "parameter", "settings"],
    "error_rate_disclosure": ["error rate", "false positive", "false negative", "sensitivity", "specificity", "median error", "interval", "confidence interval"],
    "reproducibility": ["reproduce", "reproducible", "versioned", "model version", "protocol", "log", "seed", "attached", "settings", "controls", "profile", "measurement log"],
    "scientific_validity": ["validation", "validation comparisons", "empirical", "study", "sample size", "published", "standard", "known outcome", "laboratory"],
    "methodological_clarity": ["method", "formula", "pipeline", "compared", "fitting", "preprocessing", "measurement", "annotated", "classification"],
    "peer_review_support": ["peer-reviewed", "publication", "published", "journal", "literature", "study", "validation study"],
    "bias_risk_control": ["bias", "demographic", "population", "subgroup", "representative", "training population", "limitations", "alternate"],
    "confidence_calibration": ["confidence", "calibrated", "probability", "interval", "uncertainty", "bootstrap", "likelihood", "alternate"],
}


def _contains(text: str, terms: list[str]) -> list[str]:
    lower = text.lower()
    return [term for term in terms if term in lower]


def _level_from_score(score: float) -> RiskLevel:
    if score >= 8:
        return "Low"
    if score >= 6:
        return "Moderate"
    if score >= 4:
        return "High"
    return "Critical"


def _likelihood(score: float) -> str:
    if score >= 82:
        return "Strong admissibility likelihood under Daubert scrutiny"
    if score >= 65:
        return "Moderate admissibility likelihood under Daubert scrutiny"
    if score >= 45:
        return "Contested admissibility with substantial judicial risk"
    return "Low admissibility likelihood without major remediation"


def _recommendation(score: float) -> str:
    if score >= 82:
        return "Admit with focused foundation testimony and disclosure of limitations."
    if score >= 65:
        return "Conditionally support admission after targeted supplementation."
    if score >= 45:
        return "Require substantial reliability foundation before offering the evidence."
    return "Do not rely on this AI explanation for admission without revalidation and rewritten disclosure."


def _base_dimension_score(case: ForensicCaseInput, key: str, explainability_score: float, readability_score: float) -> DimensionScore:
    text = f"{case.conclusion}\n{case.explanationText}\n{' '.join(case.statisticalClaims)}\n{' '.join(case.evidenceReferences)}"
    lower = text.lower()
    signals = _contains(text, KEYWORDS.get(key, []))
    score = min(9.5, 3.0 + len(signals) * 1.45)

    if key == "explainability":
        score = explainability_score
        signals = ["structured reasoning score", "evidence traceability score", "uncertainty disclosure score"]
    elif key == "testability":
        if case.statisticalClaims:
            score += min(1.1, len(case.statisticalClaims) * 0.35)
        if "validation study" in lower or "validation comparisons" in lower:
            score += 1.0
        if "does not provide a complete sensitivity analysis" in lower:
            score -= 0.8
    elif key == "error_rate_disclosure" and case.statisticalClaims:
        score += min(2.4, len(case.statisticalClaims) * 0.8)
        if "not disclosed" in lower or "does not list" in lower:
            score -= 1.4
    elif key == "confidence_calibration":
        if case.confidenceScore is not None:
            score += 1.0
        if case.statisticalClaims:
            score += min(1.0, len(case.statisticalClaims) * 0.35)
        if case.confidenceScore and case.confidenceScore >= 0.93 and not _contains(text, ["interval", "error", "false positive", "uncertainty"]):
            score -= 2.0
            signals.append("overconfidence risk")
    elif key == "bias_risk_control":
        negative_bias_disclosure = any(
            phrase in lower
            for phrase in [
                "does not list training population",
                "training population, validation size",
                "demographic bias risks are not",
                "subgroup performance is not",
                "population or subgroup controls are not",
            ]
        )
        if negative_bias_disclosure:
            score -= 2.4
            signals.append("population disclosure absent")
        elif not _contains(text, ["bias", "demographic", "population", "subgroup", "training population"]):
            score = max(score - 0.4, 5.0)
            signals.append("no subgroup or population disclosure")
        else:
            score += 0.8
    elif key == "transparency":
        score += min(1.0, len(case.metadata) * 0.18)
    elif key == "reproducibility":
        if case.metadata.get("model_version") or "model_version" in case.metadata:
            score += 0.8
        if len(case.evidenceReferences) >= 3:
            score += 0.7
    elif key == "methodological_clarity":
        if readability_score < 5:
            score -= 0.7

    score = round(max(0, min(10, score)), 1)
    rationale = _dimension_rationale(key, score, signals)
    return DimensionScore(
        key=key,
        label=DIMENSION_LABELS[key],
        score=score,
        weight=DIMENSION_WEIGHTS[key],
        level=_level_from_score(score),
        rationale=rationale,
        signals=signals[:8],
    )


def _dimension_rationale(key: str, score: float, signals: list[str]) -> str:
    label = DIMENSION_LABELS[key]
    if score >= 8:
        return f"{label} is well supported by explicit disclosures: {', '.join(signals[:4]) or 'structured evidence'}."
    if score >= 6:
        return f"{label} has usable support, but the record would benefit from more precise courtroom foundation."
    if score >= 4:
        return f"{label} is vulnerable because key disclosures are partial or generalized."
    return f"{label} is a serious admissibility weakness and should be remediated before reliance."


def build_daubert_factors(dimensions: list[DimensionScore]) -> list[DaubertFactorScore]:
    by_key = {dimension.key: dimension for dimension in dimensions}

    def avg(keys: list[str]) -> float:
        return round(mean(by_key[key].score for key in keys), 1)

    factors = [
        ("Testability", ["testability", "methodological_clarity"]),
        ("Peer Review / Publication", ["peer_review_support", "scientific_validity"]),
        ("Known Error Rates", ["error_rate_disclosure", "confidence_calibration"]),
        ("Standards & Controls", ["reproducibility", "transparency", "methodological_clarity"]),
        ("General Scientific Acceptance", ["scientific_validity", "peer_review_support", "bias_risk_control"]),
    ]
    result: list[DaubertFactorScore] = []
    for factor, keys in factors:
        score = avg(keys)
        if score >= 8:
            rationale = f"{factor} is strongly documented for this record."
        elif score >= 6:
            rationale = f"{factor} is present but should be reinforced for judicial review."
        elif score >= 4:
            rationale = f"{factor} is partially addressed and likely to draw admissibility challenge."
        else:
            rationale = f"{factor} is under-supported and creates a major Daubert risk."
        result.append(DaubertFactorScore(factor=factor, score=score, rationale=rationale, linkedDimensions=keys))
    return result


def build_cross_exam(dimensions: list[DimensionScore], case: ForensicCaseInput) -> CrossExaminationAssessment:
    weak = [dimension for dimension in dimensions if dimension.score < 6.5]
    critical = [dimension for dimension in dimensions if dimension.score < 4.5]
    questions = [
        CrossExaminationQuestion(
            question="What evidence contributed most to the model's conclusion?",
            purpose="Tests whether the explanation links the conclusion to specific record evidence.",
            vulnerability="Moderate",
            expectedSupport="Region-level, measurement-level, or exhibit-level evidence attribution.",
        ),
        CrossExaminationQuestion(
            question="What is the known false positive and false negative rate under comparable conditions?",
            purpose="Tests Daubert error-rate disclosure.",
            vulnerability="High" if any(d.key == "error_rate_disclosure" and d.score < 6 for d in dimensions) else "Moderate",
            expectedSupport="Validation data, confidence intervals, and comparable test conditions.",
        ),
        CrossExaminationQuestion(
            question="Can an independent examiner reproduce this output with the same model version and inputs?",
            purpose="Tests reproducibility and standards.",
            vulnerability="High" if any(d.key == "reproducibility" and d.score < 6 for d in dimensions) else "Moderate",
            expectedSupport="Versioned model, preprocessing settings, evidence files, and audit logs.",
        ),
        CrossExaminationQuestion(
            question="Has this method or this implementation been peer reviewed or published?",
            purpose="Tests scientific acceptance and publication support.",
            vulnerability="High" if any(d.key == "peer_review_support" and d.score < 6 for d in dimensions) else "Moderate",
            expectedSupport="Peer-reviewed publications or documented validation studies.",
        ),
        CrossExaminationQuestion(
            question="What limitations or alternative explanations could change the conclusion?",
            purpose="Tests uncertainty disclosure and overclaiming.",
            vulnerability="High" if case.confidenceScore and case.confidenceScore > 0.9 else "Moderate",
            expectedSupport="Known limitations, alternate classifications, and sensitivity analysis.",
        ),
        CrossExaminationQuestion(
            question="Was the model evaluated for demographic, acquisition, or quality-related bias?",
            purpose="Tests bias and reliability risk.",
            vulnerability="High" if any(d.key == "bias_risk_control" and d.score < 6 for d in dimensions) else "Moderate",
            expectedSupport="Subgroup analysis, training population disclosure, and quality controls.",
        ),
    ]

    resilience = round(max(0, 10 - len(weak) * 0.7 - len(critical) * 0.8), 1)
    if resilience >= 8:
        likelihood: RiskLevel = "Low"
    elif resilience >= 6:
        likelihood = "Moderate"
    elif resilience >= 4:
        likelihood = "High"
    else:
        likelihood = "Critical"

    vulnerable_points = [f"{dimension.label}: {dimension.rationale}" for dimension in weak[:6]]
    weak_responses = [
        "A response relying only on the model's confidence score would be insufficient.",
        "A response that does not separate method validation from case-specific application would remain vulnerable.",
    ]
    if any(d.key == "error_rate_disclosure" and d.score < 6 for d in dimensions):
        weak_responses.append("The record lacks a robust answer on known or expected error rates.")
    if any(d.key == "peer_review_support" and d.score < 6 for d in dimensions):
        weak_responses.append("The record may not withstand questions about independent scientific review.")

    return CrossExaminationAssessment(
        resilienceScore=resilience,
        challengeLikelihood=likelihood,
        generatedQuestions=questions,
        vulnerableReasoningPoints=vulnerable_points,
        weakResponses=weak_responses,
    )


def _strengths(dimensions: list[DimensionScore]) -> list[str]:
    strong = [dimension for dimension in dimensions if dimension.score >= 7.5]
    return [f"{dimension.label}: {dimension.rationale}" for dimension in strong[:5]] or [
        "The record contains enough information to begin a structured Daubert review."
    ]


def _weaknesses(dimensions: list[DimensionScore]) -> list[str]:
    weak = [dimension for dimension in dimensions if dimension.score < 6.5]
    return [f"{dimension.label}: {dimension.rationale}" for dimension in weak[:6]]


def _legal_concerns(dimensions: list[DimensionScore], case: ForensicCaseInput) -> list[str]:
    concerns: list[str] = []
    by_key = {dimension.key: dimension for dimension in dimensions}
    if by_key["error_rate_disclosure"].score < 6:
        concerns.append("Known error rates are not adequately disclosed for comparable evidence conditions.")
    if by_key["peer_review_support"].score < 6:
        concerns.append("Peer review or publication support is too thin for confident admissibility foundation.")
    if by_key["testability"].score < 6:
        concerns.append("The explanation does not clearly show how the method can be tested or falsified.")
    if case.confidenceScore and case.confidenceScore > 0.9 and by_key["confidence_calibration"].score < 7:
        concerns.append("High confidence language may be characterized as overclaiming without calibration evidence.")
    return concerns


def _reproducibility_concerns(dimensions: list[DimensionScore]) -> list[str]:
    by_key = {dimension.key: dimension for dimension in dimensions}
    concerns: list[str] = []
    if by_key["reproducibility"].score < 6:
        concerns.append("Independent reproduction materials are incomplete.")
    if by_key["transparency"].score < 6:
        concerns.append("Model version, parameters, inputs, or preprocessing settings need clearer disclosure.")
    if by_key["methodological_clarity"].score < 6:
        concerns.append("The method sequence is too general to audit reliably.")
    return concerns


def _bias_summary(dimensions: list[DimensionScore], case: ForensicCaseInput) -> str:
    score = next(d.score for d in dimensions if d.key == "bias_risk_control")
    if score >= 8:
        return "Bias risk is actively addressed through population, limitation, or subgroup disclosures."
    if score >= 6:
        return "Bias risk is partially addressed, but the admissibility record should add subgroup and acquisition-condition validation."
    if case.confidenceScore and case.confidenceScore > 0.9:
        return "Bias risk is elevated because the report asserts high confidence while omitting population or subgroup reliability evidence."
    return "Bias risk is unresolved because population, demographic, acquisition, or subgroup controls are not meaningfully disclosed."


def _courtroom_readiness(score: float, readability_score: float, cross_exam_score: float) -> str:
    if score >= 80 and readability_score >= 7 and cross_exam_score >= 7:
        return "Courtroom-ready with focused expert foundation and clear limitation testimony."
    if score >= 65:
        return "Usable for a Daubert hearing after supplementing weak disclosures and simplifying technical passages."
    if score >= 45:
        return "Likely to face sustained admissibility challenge unless validation, error-rate, and explanation gaps are repaired."
    return "Not courtroom-ready in its current form."


def _suggested_improvements(dimensions: list[DimensionScore], readability_score: float) -> list[str]:
    improvements: list[str] = []
    by_key = {dimension.key: dimension for dimension in dimensions}
    if by_key["error_rate_disclosure"].score < 7:
        improvements.append("Add known false positive and false negative rates for comparable evidence quality.")
    if by_key["reproducibility"].score < 7:
        improvements.append("Attach reproducibility materials: model version, settings, preprocessing profile, and audit log.")
    if by_key["peer_review_support"].score < 7:
        improvements.append("Cite independent validation studies or clearly separate internal validation from peer-reviewed support.")
    if by_key["bias_risk_control"].score < 7:
        improvements.append("Disclose training population, subgroup performance, and acquisition-condition limitations.")
    if readability_score < 7:
        improvements.append("Rewrite technical passages into judge-facing language and define specialized terms.")
    if by_key["confidence_calibration"].score < 7:
        improvements.append("Explain how the confidence score was calibrated and what uncertainty range it implies.")
    return improvements[:7]


def _judicial_report(result: EvaluationResult) -> str:
    factor_lines = "\n".join(
        f"- {factor.factor}: {factor.score}/10. {factor.rationale}" for factor in result.daubertFactors
    )
    weaknesses = "\n".join(f"- {item}" for item in result.weaknesses) or "- No major weaknesses identified."
    improvements = "\n".join(f"- {item}" for item in result.suggestedImprovements) or "- Maintain current documentation and expert foundation."
    return (
        f"VERIDICT ADMISSIBILITY MEMORANDUM\n\n"
        f"Case: {result.title}\n"
        f"Forensic domain: {result.forensicType}\n"
        f"Source system: {result.sourceModel}\n\n"
        f"Executive Summary: VeriDict assigns an admissibility score of {result.admissibilityScore}/100. "
        f"The resulting assessment is: {result.admissibilityLikelihood}. Legal risk is {result.legalRiskLevel}.\n\n"
        f"Daubert Factor Analysis:\n{factor_lines}\n\n"
        f"Principal Weaknesses:\n{weaknesses}\n\n"
        f"Courtroom Readiness: {result.courtroomReadiness}\n\n"
        f"Suggested Improvements:\n{improvements}\n\n"
        f"Recommendation: {result.recommendation}"
    )


def evaluate_case(case: ForensicCaseInput) -> EvaluationResult:
    explainability = assess_explainability(case)
    readability = assess_readability(case.explanationText)

    dimensions = [
        _base_dimension_score(case, key, explainability.score, readability.score)
        for key in DIMENSION_WEIGHTS
    ]
    weighted = sum(dimension.score * dimension.weight for dimension in dimensions)
    admissibility_score = round(weighted * 10, 1)
    daubert = build_daubert_factors(dimensions)
    cross_exam = build_cross_exam(dimensions, case)
    legal_risk = _level_from_score(admissibility_score / 10)

    uploaded_at = case.uploadedAt or datetime.now(timezone.utc)
    result = EvaluationResult(
        caseId=case.id or f"case-{uuid4().hex[:10]}",
        title=case.title,
        forensicType=case.forensicType,
        sourceModel=case.sourceModel,
        uploadedAt=uploaded_at,
        admissibilityScore=admissibility_score,
        admissibilityLikelihood=_likelihood(admissibility_score),
        legalRiskLevel=legal_risk,
        recommendation=_recommendation(admissibility_score),
        dimensions=dimensions,
        daubertFactors=daubert,
        explainability=explainability,
        readability=readability,
        crossExamination=cross_exam,
        strengths=_strengths(dimensions),
        weaknesses=_weaknesses(dimensions),
        legalConcerns=_legal_concerns(dimensions, case),
        reproducibilityConcerns=_reproducibility_concerns(dimensions),
        biasRiskSummary=_bias_summary(dimensions, case),
        reliabilityAssessment=(
            "Reliability foundation is strongest where validation, error-rate disclosure, reproducibility materials, "
            "and uncertainty language converge. Weak dimensions should be treated as pre-hearing remediation tasks."
        ),
        courtroomReadiness=_courtroom_readiness(admissibility_score, readability.score, cross_exam.resilienceScore),
        suggestedImprovements=[],
        judicialReport="",
    )
    result.suggestedImprovements = _suggested_improvements(dimensions, readability.score)
    result.judicialReport = _judicial_report(result)
    return result


def aggregate_analytics(results: list[EvaluationResult]) -> dict:
    if not results:
        return {
            "totalCases": 0,
            "averageAdmissibilityScore": 0,
            "averageExplainabilityScore": 0,
            "averageReadabilityScore": 0,
            "highRiskCases": 0,
            "forensicTypeBreakdown": {},
            "dimensionAverages": {},
            "trend": [],
        }

    dimension_keys = [dimension.key for dimension in results[0].dimensions]
    dimension_averages = {
        key: round(mean(next(d.score for d in result.dimensions if d.key == key) for result in results), 1)
        for key in dimension_keys
    }
    type_breakdown: dict[str, int] = {}
    for result in results:
        type_breakdown[result.forensicType] = type_breakdown.get(result.forensicType, 0) + 1

    return {
        "totalCases": len(results),
        "averageAdmissibilityScore": round(mean(result.admissibilityScore for result in results), 1),
        "averageExplainabilityScore": round(mean(result.explainability.score for result in results), 1),
        "averageReadabilityScore": round(mean(result.readability.score for result in results), 1),
        "highRiskCases": sum(1 for result in results if result.legalRiskLevel in {"High", "Critical"}),
        "forensicTypeBreakdown": type_breakdown,
        "dimensionAverages": dimension_averages,
        "trend": [
            {
                "caseId": result.caseId,
                "title": re.sub(r"\s+Report$", "", result.title),
                "score": result.admissibilityScore,
                "risk": result.legalRiskLevel,
            }
            for result in results
        ],
    }
