export type RiskLevel = "Low" | "Moderate" | "High" | "Critical";

export type ForensicCaseInput = {
  id?: string;
  title: string;
  forensicType: string;
  sourceModel: string;
  conclusion: string;
  confidenceScore?: number;
  explanationText: string;
  metadata: Record<string, unknown>;
  evidenceReferences: string[];
  statisticalClaims: string[];
  uploadedAt?: string;
};

export type DimensionScore = {
  key: string;
  label: string;
  score: number;
  weight: number;
  level: RiskLevel;
  rationale: string;
  signals: string[];
};

export type DaubertFactorScore = {
  factor: string;
  score: number;
  rationale: string;
  linkedDimensions: string[];
};

export type ReadabilityAssessment = {
  score: number;
  fleschReadingEase: number;
  sentenceCount: number;
  averageSentenceLength: number;
  terminologyDensity: number;
  difficultTerms: string[];
  ambiguousPhrases: string[];
  simplifiedExplanation: string;
  problematicSections: string[];
};

export type ExplainabilityAssessment = {
  score: number;
  completeness: number;
  causalClarity: number;
  evidenceTraceability: number;
  uncertaintyDisclosure: number;
  internalConsistency: number;
  missingReasoningSteps: string[];
  unsupportedConclusions: string[];
  contradictionFlags: string[];
};

export type CrossExaminationQuestion = {
  question: string;
  purpose: string;
  vulnerability: RiskLevel;
  expectedSupport: string;
};

export type CrossExaminationAssessment = {
  resilienceScore: number;
  challengeLikelihood: RiskLevel;
  generatedQuestions: CrossExaminationQuestion[];
  vulnerableReasoningPoints: string[];
  weakResponses: string[];
};

export type EvaluationResult = {
  caseId: string;
  title: string;
  forensicType: string;
  sourceModel: string;
  uploadedAt: string;
  admissibilityScore: number;
  admissibilityLikelihood: string;
  legalRiskLevel: RiskLevel;
  recommendation: string;
  dimensions: DimensionScore[];
  daubertFactors: DaubertFactorScore[];
  explainability: ExplainabilityAssessment;
  readability: ReadabilityAssessment;
  crossExamination: CrossExaminationAssessment;
  strengths: string[];
  weaknesses: string[];
  legalConcerns: string[];
  reproducibilityConcerns: string[];
  biasRiskSummary: string;
  reliabilityAssessment: string;
  courtroomReadiness: string;
  suggestedImprovements: string[];
  judicialReport: string;
};

export type AnalyticsSummary = {
  totalCases: number;
  averageAdmissibilityScore: number;
  averageExplainabilityScore: number;
  averageReadabilityScore: number;
  highRiskCases: number;
  forensicTypeBreakdown: Record<string, number>;
  dimensionAverages: Record<string, number>;
  trend: Array<{ caseId: string; title: string; score: number; risk: RiskLevel }>;
};
