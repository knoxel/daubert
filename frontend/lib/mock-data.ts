import type { AnalyticsSummary, DimensionScore, EvaluationResult, ForensicCaseInput, RiskLevel } from "@/lib/types";

const uploadedAt = "2026-05-07T10:30:00.000Z";

export const mockCases: ForensicCaseInput[] = [
  {
    id: "fp-2026-001",
    title: "Latent Fingerprint Similarity Report",
    forensicType: "Fingerprint Matching",
    sourceModel: "RidgeNet-XAI v2.1",
    confidenceScore: 0.87,
    conclusion: "The latent print is highly similar to the reference print, with ridge-flow and minutiae alignment supporting an inclusion opinion.",
    explanationText:
      "The model compared ridge endings, bifurcations, ridge-flow continuity, and local pore structure across twelve annotated regions. The strongest evidence came from regions R3, R5, and R8 where minutiae orientation stayed within the published tolerance threshold. The report cites a validation study using 18,000 latent-reference comparisons and gives a false positive rate of 0.8 percent under comparable image quality.",
    evidenceReferences: ["R3 ridge map", "R5 minutiae overlay", "R8 orientation plot", "Lab SOP FP-14"],
    statisticalClaims: ["0.8% false positive rate", "18,000 validation comparisons", "87% calibrated confidence"],
    metadata: { model_version: "2.1", image_quality: "medium", standard: "SOP FP-14" },
    uploadedAt
  },
  {
    id: "bs-2026-014",
    title: "Bloodstain Pattern Directionality Explanation",
    forensicType: "Bloodstain Pattern Analysis",
    sourceModel: "SpatterTrace Assist 1.4",
    confidenceScore: 0.72,
    conclusion: "The system classifies the pattern as consistent with a medium-velocity impact event from the southeast quadrant.",
    explanationText:
      "The conclusion is based on ellipse geometry, stain elongation, and convergence estimates from the photographed wall grid. The model found the likely area of origin by fitting stain major-axis vectors, but the report does not provide a complete sensitivity analysis for camera angle correction. Known error rates for low-resolution photographs are not disclosed.",
    evidenceReferences: ["Wall grid photo A", "Vector convergence diagram", "Scene scale marker"],
    statisticalClaims: ["72% confidence", "bootstrap agreement described as moderate"],
    metadata: { model_version: "1.4", image_quality: "low-medium", validation: "internal only" },
    uploadedAt
  },
  {
    id: "ba-2026-022",
    title: "Ballistic Trajectory Reconstruction Summary",
    forensicType: "Ballistics",
    sourceModel: "TrajectoryLab ML 3.0",
    confidenceScore: 0.91,
    conclusion: "The trajectory estimate places the origin window within a 12-degree horizontal arc from the northwest position.",
    explanationText:
      "The system combined impact angle measurements, projectile deformation notes, and scene geometry to estimate a likely trajectory cone. It provides the formula used for angle reconstruction and lists the input measurements. The report states that the method is testable through controlled trajectory reconstruction and cites two published validation studies.",
    evidenceReferences: ["Impact angle table", "3D scene file", "Projectile deformation notes"],
    statisticalClaims: ["median angular error 3.1 degrees", "95% interval +/- 6.4 degrees", "91% confidence"],
    metadata: { model_version: "3.0", scene_scan: "laser scan", standards: "measurement log required" },
    uploadedAt
  },
  {
    id: "dna-2026-031",
    title: "DNA Mixture Probability Explanation",
    forensicType: "DNA Probability",
    sourceModel: "MixtureLikelihood Review 2.6",
    confidenceScore: 0.84,
    conclusion: "The probabilistic genotyping output reports that the reference profile is substantially more likely under the prosecution hypothesis than under the defense hypothesis.",
    explanationText:
      "The report identifies the loci contributing most to the likelihood ratio, lists the assumed contributor count, and provides sensitivity checks for alternate contributor-number assumptions. It discloses the laboratory validation range and states that low-template samples outside the validated range require separate caution language. The explanation describes uncertainty intervals but uses technical likelihood-ratio terminology that may require courtroom translation.",
    evidenceReferences: ["Locus contribution table", "Contributor count sensitivity appendix", "Lab validation range memo"],
    statisticalClaims: ["84% calibrated confidence", "LR interval disclosed", "validated for two-to-four contributor mixtures"],
    metadata: { model_version: "2.6", template_quantity: "borderline", validation: "external lab study cited" },
    uploadedAt
  },
  {
    id: "wc-2026-008",
    title: "Wound Pattern Classification Report",
    forensicType: "Wound Classification",
    sourceModel: "LesionClass-Forensic Beta",
    confidenceScore: 0.96,
    conclusion: "The wound is classified as sharp-force trauma with very high confidence.",
    explanationText:
      "The model identifies a sharp-force wound because the contour appears narrow and elongated. The output says the result is obvious and reliable. It does not list training population, validation size, image acquisition controls, false positive rate, false negative rate, inter-rater comparison, or peer-reviewed support.",
    evidenceReferences: ["Autopsy image crop"],
    statisticalClaims: ["96% confidence"],
    metadata: { model_stage: "beta", review_status: "unreviewed", image_quality: "unknown" },
    uploadedAt
  }
];

const dimensionLabels = [
  ["testability", "Testability"],
  ["explainability", "Explainability"],
  ["transparency", "Transparency"],
  ["error_rate_disclosure", "Error Rate Disclosure"],
  ["reproducibility", "Reproducibility"],
  ["scientific_validity", "Scientific Validity"],
  ["methodological_clarity", "Methodological Clarity"],
  ["peer_review_support", "Peer Review Support"],
  ["bias_risk_control", "Bias Risk Control"],
  ["confidence_calibration", "Confidence Calibration"]
] as const;

function level(score: number): RiskLevel {
  if (score >= 8) return "Low";
  if (score >= 6) return "Moderate";
  if (score >= 4) return "High";
  return "Critical";
}

function dimensions(scores: number[]): DimensionScore[] {
  return dimensionLabels.map(([key, label], index) => ({
    key,
    label,
    score: scores[index],
    weight: [0.11, 0.12, 0.1, 0.12, 0.1, 0.1, 0.1, 0.08, 0.08, 0.09][index],
    level: level(scores[index]),
    rationale:
      scores[index] >= 8
        ? `${label} is well supported by explicit case disclosures.`
        : scores[index] >= 6
          ? `${label} has usable support but should be reinforced before a contested hearing.`
          : `${label} remains vulnerable under focused Daubert questioning.`,
    signals: ["case explanation", "metadata", "statistical claim"].slice(0, scores[index] >= 8 ? 3 : 2)
  }));
}

function buildEvaluation(caseId: string, scores: number[], score: number, risk: RiskLevel): EvaluationResult {
  const source = mockCases.find((item) => item.id === caseId)!;
  const dims = dimensions(scores);
  const lowDims = dims.filter((dimension) => dimension.score < 6.5);
  return {
    caseId,
    title: source.title,
    forensicType: source.forensicType,
    sourceModel: source.sourceModel,
    uploadedAt,
    admissibilityScore: score,
    admissibilityLikelihood:
      score >= 82
        ? "Strong admissibility likelihood under Daubert scrutiny"
        : score >= 65
          ? "Moderate admissibility likelihood under Daubert scrutiny"
          : "Contested admissibility with substantial judicial risk",
    legalRiskLevel: risk,
    recommendation:
      score >= 82
        ? "Admit with focused foundation testimony and disclosure of limitations."
        : score >= 65
          ? "Conditionally support admission after targeted supplementation."
          : "Require substantial reliability foundation before offering the evidence.",
    dimensions: dims,
    daubertFactors: [
      { factor: "Testability", score: (scores[0] + scores[6]) / 2, rationale: "Testing support is derived from validation and method clarity.", linkedDimensions: ["testability", "methodological_clarity"] },
      { factor: "Peer Review / Publication", score: (scores[5] + scores[7]) / 2, rationale: "Publication support is measured separately from internal validation.", linkedDimensions: ["scientific_validity", "peer_review_support"] },
      { factor: "Known Error Rates", score: (scores[3] + scores[9]) / 2, rationale: "Error-rate and confidence calibration disclosures drive this factor.", linkedDimensions: ["error_rate_disclosure", "confidence_calibration"] },
      { factor: "Standards & Controls", score: (scores[2] + scores[4] + scores[6]) / 3, rationale: "Controls depend on transparency, reproducibility, and method sequence.", linkedDimensions: ["transparency", "reproducibility", "methodological_clarity"] },
      { factor: "General Scientific Acceptance", score: (scores[5] + scores[7] + scores[8]) / 3, rationale: "Acceptance is proxied through validation, publication, and bias disclosures.", linkedDimensions: ["scientific_validity", "peer_review_support", "bias_risk_control"] }
    ].map((factor) => ({ ...factor, score: Number(factor.score.toFixed(1)) })),
    explainability: {
      score: scores[1],
      completeness: Math.min(10, scores[1] + 0.5),
      causalClarity: scores[6],
      evidenceTraceability: scores[2],
      uncertaintyDisclosure: scores[9],
      internalConsistency: risk === "Low" ? 9 : risk === "Moderate" ? 7.2 : 5.4,
      missingReasoningSteps: lowDims.map((dimension) => `${dimension.label} needs additional foundation.`).slice(0, 3),
      unsupportedConclusions: risk === "High" ? ["High confidence language is not matched by validation detail."] : [],
      contradictionFlags: []
    },
    readability: {
      score: caseId === "wc-2026-008" ? 6.3 : caseId === "bs-2026-014" ? 7.1 : 8.2,
      fleschReadingEase: caseId === "wc-2026-008" ? 45.1 : 52.4,
      sentenceCount: 6,
      averageSentenceLength: 22.4,
      terminologyDensity: 2.4,
      difficultTerms: ["validation", "confidence", "threshold"],
      ambiguousPhrases: caseId === "wc-2026-008" ? ["obvious", "reliable", "appears"] : ["likely", "consistent with"],
      simplifiedExplanation: source.explanationText.replace("minutiae", "small fingerprint ridge details").replace("validation", "testing against known outcomes"),
      problematicSections: [source.explanationText.split(".")[0]]
    },
    crossExamination: {
      resilienceScore: risk === "Low" ? 8.4 : risk === "Moderate" ? 6.8 : 4.2,
      challengeLikelihood: risk,
      generatedQuestions: [
        { question: "What evidence contributed most to the model's conclusion?", purpose: "Evidence traceability", vulnerability: "Moderate", expectedSupport: "Region-level or measurement-level attribution." },
        { question: "What is the false positive rate under comparable evidence conditions?", purpose: "Daubert error-rate review", vulnerability: scores[3] < 6 ? "High" : "Moderate", expectedSupport: "Validation data and confidence intervals." },
        { question: "Can an independent examiner reproduce this output?", purpose: "Standards and controls", vulnerability: scores[4] < 6 ? "High" : "Moderate", expectedSupport: "Model version, settings, and audit logs." },
        { question: "What limitations or alternatives could change the conclusion?", purpose: "Uncertainty disclosure", vulnerability: scores[9] < 6 ? "High" : "Moderate", expectedSupport: "Known limitations and alternate classifications." },
        { question: "Which parts of the explanation are independently observable rather than model-internal assertions?", purpose: "Explainability foundation", vulnerability: scores[1] < 7 ? "High" : "Moderate", expectedSupport: "Exhibit-linked reasoning and human-reviewable intermediate steps." }
      ],
      vulnerableReasoningPoints: lowDims.map((dimension) => `${dimension.label}: ${dimension.rationale}`),
      weakResponses: ["Relying only on the model confidence score would be insufficient.", "Internal validation should not be presented as independent peer review."]
    },
    strengths: dims.filter((dimension) => dimension.score >= 7.5).map((dimension) => `${dimension.label}: ${dimension.rationale}`).slice(0, 4),
    weaknesses: lowDims.map((dimension) => `${dimension.label}: ${dimension.rationale}`),
    legalConcerns: lowDims.map((dimension) => `${dimension.label} may draw admissibility challenge.`).slice(0, 4),
    reproducibilityConcerns: scores[4] < 7 ? ["Independent reproduction materials are incomplete."] : [],
    biasRiskSummary: scores[8] >= 7 ? "Bias risk is partially addressed through disclosed limitations." : "Bias risk is unresolved because population or subgroup controls are not meaningfully disclosed.",
    reliabilityAssessment: "Reliability depends on alignment among validation, error-rate disclosure, reproducibility materials, and uncertainty language.",
    courtroomReadiness: score >= 80 ? "Courtroom-ready with focused expert foundation." : score >= 65 ? "Usable after targeted supplementation." : "Likely to face sustained admissibility challenge.",
    suggestedImprovements: lowDims.map((dimension) => `Supplement ${dimension.label.toLowerCase()} before a contested hearing.`).slice(0, 5),
    judicialReport: `VERIDICT ADMISSIBILITY MEMORANDUM\n\nCase: ${source.title}\nForensic Discipline: ${source.forensicType}\nSource System: ${source.sourceModel}\n\nI. Executive Summary\nVeriDict assigns an admissibility score of ${score}/100. ${score >= 65 ? "The present record may support admission if the proponent supplements the foundation identified below." : "The present record contains substantial Daubert vulnerabilities that should be resolved before the evidence is offered."}\n\nII. Admissibility Conclusion\n${score >= 82 ? "Admission is supportable with focused expert testimony on method limits, validation conditions, and reproducibility materials." : score >= 65 ? "Admission should be treated as conditional. The record requires targeted supplementation before a contested reliability hearing." : "The record is not courtroom-ready. A court would have a meaningful basis to exclude or limit the evidence absent additional reliability foundation."}\n\nIII. Daubert Factor Analysis\nTestability: ${dims[0].rationale}\nKnown Error Rates: ${dims[3].rationale}\nStandards and Controls: ${dims[2].rationale} ${dims[4].rationale}\nPeer Review and Scientific Validity: ${dims[5].rationale} ${dims[7].rationale}\nGeneral Acceptance and Bias Controls: ${dims[8].rationale}\n\nIV. Explainability Assessment\nThe report is evaluated for causal clarity, exhibit-level traceability, uncertainty disclosure, and whether a non-technical legal audience can understand the reasoning without relying on model authority alone.\n\nV. Courtroom Risks\n${lowDims.length ? lowDims.map((dimension) => `- ${dimension.label}: ${dimension.rationale}`).join("\n") : "- No material Daubert weaknesses were identified in the sampled record."}\n\nVI. Recommendation\n${score >= 65 ? "Conditionally support admission after supplementation of the weaker factors, with expert testimony limited to disclosed validation conditions." : "Require additional validation, error-rate disclosure, reproducibility materials, and limitation language before admission is supported."}`
  };
}

export const mockEvaluations: EvaluationResult[] = [
  buildEvaluation("fp-2026-001", [8.2, 8.7, 8.1, 8.3, 8.2, 8, 8.5, 7.8, 6.6, 8.1], 80.5, "Low"),
  buildEvaluation("bs-2026-014", [7.1, 7.2, 6.7, 4.8, 5.9, 6.4, 6.6, 5.7, 5.3, 6.9], 63.1, "Moderate"),
  buildEvaluation("ba-2026-022", [8.9, 8.1, 8.5, 8.8, 8.6, 8.3, 8.9, 8.1, 6.4, 8.4], 82.9, "Low"),
  buildEvaluation("dna-2026-031", [8.4, 7.5, 7.8, 8.2, 7.4, 8.1, 7.1, 7.7, 6.9, 7.8], 77.6, "Moderate"),
  buildEvaluation("wc-2026-008", [3.9, 4.7, 4.2, 4.9, 3.7, 4.1, 4.4, 3.8, 3.4, 4.8], 42.3, "High")
];

export const mockAnalytics: AnalyticsSummary = {
  totalCases: mockEvaluations.length,
  averageAdmissibilityScore: 69.3,
  averageExplainabilityScore: 7.2,
  averageReadabilityScore: 7.5,
  highRiskCases: 1,
  forensicTypeBreakdown: {
    "Fingerprint Matching": 1,
    "Bloodstain Pattern Analysis": 1,
    Ballistics: 1,
    "DNA Probability": 1,
    "Wound Classification": 1
  },
  dimensionAverages: Object.fromEntries(
    dimensionLabels.map(([key]) => [
      key,
      Number((mockEvaluations.reduce((sum, item) => sum + item.dimensions.find((dimension) => dimension.key === key)!.score, 0) / mockEvaluations.length).toFixed(1))
    ])
  ),
  trend: mockEvaluations.map((item) => ({
    caseId: item.caseId,
    title: item.title.replace(" Report", ""),
    score: item.admissibilityScore,
    risk: item.legalRiskLevel
  }))
};
