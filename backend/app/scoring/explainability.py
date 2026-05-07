from __future__ import annotations

import re

from app.schemas import ExplainabilityAssessment, ForensicCaseInput


CAUSAL_MARKERS = {"because", "therefore", "due to", "based on", "supports", "contributes", "reflects"}
UNCERTAINTY_MARKERS = {"uncertain", "limitation", "confidence", "interval", "error", "false positive", "false negative", "alternate", "reduced"}
EVIDENCE_MARKERS = {"region", "image", "measurement", "table", "plot", "overlay", "mask", "reference", "photo", "grid", "scene", "log"}
METHOD_MARKERS = {"compared", "fitting", "formula", "threshold", "validation", "model version", "preprocessing", "controls", "protocol"}


def _hits(text: str, markers: set[str]) -> list[str]:
    lower = text.lower()
    return sorted(marker for marker in markers if marker in lower)


def _score_from_hits(hit_count: int, target: int) -> float:
    return round(min(10.0, (hit_count / target) * 10), 1)


def contradiction_flags(text: str) -> list[str]:
    lower = text.lower()
    flags: list[str] = []
    if ("very high confidence" in lower or "obvious" in lower) and any(term in lower for term in ["unknown", "not disclosed", "does not", "unreviewed"]):
        flags.append("Strong certainty language appears alongside missing validation or disclosure.")
    if "match" in lower and "not match" in lower:
        flags.append("The explanation contains both match and non-match language.")
    if "reproducible" in lower and "cannot reproduce" in lower:
        flags.append("The explanation makes inconsistent reproducibility claims.")
    return flags


def assess_explainability(case: ForensicCaseInput) -> ExplainabilityAssessment:
    text = f"{case.conclusion}\n{case.explanationText}"
    lower = text.lower()
    causal_hits = _hits(text, CAUSAL_MARKERS)
    uncertainty_hits = _hits(text, UNCERTAINTY_MARKERS)
    evidence_hits = _hits(text, EVIDENCE_MARKERS)
    method_hits = _hits(text, METHOD_MARKERS)
    statistical_support = len(case.statisticalClaims)
    evidence_support = len(case.evidenceReferences)

    completeness = _score_from_hits(len(causal_hits) + len(method_hits) + statistical_support + evidence_support, 9)
    causal_clarity = _score_from_hits(len(causal_hits) + len(method_hits), 6)
    evidence_traceability = _score_from_hits(len(evidence_hits) + evidence_support, 6)
    uncertainty_disclosure = _score_from_hits(len(uncertainty_hits) + statistical_support, 6)
    consistency_penalty = len(contradiction_flags(text)) * 2.5
    internal_consistency = round(max(0, 10 - consistency_penalty), 1)

    missing_steps: list[str] = []
    if len(method_hits) < 2:
        missing_steps.append("Methodological sequence is not described with enough detail.")
    if evidence_traceability < 6:
        missing_steps.append("The conclusion is not tightly linked to specific evidence references.")
    if uncertainty_disclosure < 6:
        missing_steps.append("Uncertainty, alternatives, or error behavior are under-disclosed.")
    if "training" not in lower and "validation" not in lower:
        missing_steps.append("Training or validation basis is not identified.")
    if case.confidenceScore is not None and "confidence" not in lower:
        missing_steps.append("Numerical confidence is not explained in the reasoning text.")

    unsupported: list[str] = []
    certainty_terms = ["obvious", "reliable", "certain", "very high confidence"]
    if any(term in lower for term in certainty_terms) and not any(term in lower for term in ["false positive", "error rate", "interval", "validation"]):
        unsupported.append("Certainty language is not supported by validation or error-rate discussion.")
    if case.confidenceScore and case.confidenceScore > 0.9 and len(case.statisticalClaims) < 2:
        unsupported.append("High confidence score is not accompanied by sufficient statistical support.")

    score = round(
        (completeness * 0.24)
        + (causal_clarity * 0.2)
        + (evidence_traceability * 0.22)
        + (uncertainty_disclosure * 0.2)
        + (internal_consistency * 0.14),
        1,
    )

    return ExplainabilityAssessment(
        score=score,
        completeness=completeness,
        causalClarity=causal_clarity,
        evidenceTraceability=evidence_traceability,
        uncertaintyDisclosure=uncertainty_disclosure,
        internalConsistency=internal_consistency,
        missingReasoningSteps=missing_steps,
        unsupportedConclusions=unsupported,
        contradictionFlags=contradiction_flags(text),
    )
