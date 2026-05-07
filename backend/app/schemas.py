from __future__ import annotations

from datetime import datetime
from typing import Any, Literal

from pydantic import BaseModel, Field


RiskLevel = Literal["Low", "Moderate", "High", "Critical"]


class ForensicCaseInput(BaseModel):
    id: str | None = None
    title: str
    forensicType: str
    sourceModel: str
    conclusion: str
    confidenceScore: float | None = Field(default=None, ge=0, le=1)
    explanationText: str
    metadata: dict[str, Any] = Field(default_factory=dict)
    evidenceReferences: list[str] = Field(default_factory=list)
    statisticalClaims: list[str] = Field(default_factory=list)
    uploadedAt: datetime | None = None


class DimensionScore(BaseModel):
    key: str
    label: str
    score: float = Field(ge=0, le=10)
    weight: float
    level: RiskLevel
    rationale: str
    signals: list[str] = Field(default_factory=list)


class DaubertFactorScore(BaseModel):
    factor: str
    score: float = Field(ge=0, le=10)
    rationale: str
    linkedDimensions: list[str]


class ReadabilityAssessment(BaseModel):
    score: float = Field(ge=0, le=10)
    fleschReadingEase: float
    sentenceCount: int
    averageSentenceLength: float
    terminologyDensity: float
    difficultTerms: list[str]
    ambiguousPhrases: list[str]
    simplifiedExplanation: str
    problematicSections: list[str]


class ExplainabilityAssessment(BaseModel):
    score: float = Field(ge=0, le=10)
    completeness: float = Field(ge=0, le=10)
    causalClarity: float = Field(ge=0, le=10)
    evidenceTraceability: float = Field(ge=0, le=10)
    uncertaintyDisclosure: float = Field(ge=0, le=10)
    internalConsistency: float = Field(ge=0, le=10)
    missingReasoningSteps: list[str]
    unsupportedConclusions: list[str]
    contradictionFlags: list[str]


class CrossExaminationQuestion(BaseModel):
    question: str
    purpose: str
    vulnerability: RiskLevel
    expectedSupport: str


class CrossExaminationAssessment(BaseModel):
    resilienceScore: float = Field(ge=0, le=10)
    challengeLikelihood: RiskLevel
    generatedQuestions: list[CrossExaminationQuestion]
    vulnerableReasoningPoints: list[str]
    weakResponses: list[str]


class EvaluationResult(BaseModel):
    caseId: str
    title: str
    forensicType: str
    sourceModel: str
    uploadedAt: datetime
    admissibilityScore: float = Field(ge=0, le=100)
    admissibilityLikelihood: str
    legalRiskLevel: RiskLevel
    recommendation: str
    dimensions: list[DimensionScore]
    daubertFactors: list[DaubertFactorScore]
    explainability: ExplainabilityAssessment
    readability: ReadabilityAssessment
    crossExamination: CrossExaminationAssessment
    strengths: list[str]
    weaknesses: list[str]
    legalConcerns: list[str]
    reproducibilityConcerns: list[str]
    biasRiskSummary: str
    reliabilityAssessment: str
    courtroomReadiness: str
    suggestedImprovements: list[str]
    judicialReport: str


class CaseRecord(BaseModel):
    id: str
    title: str
    forensicType: str
    uploadedAt: datetime
    sourceModel: str
    admissibilityScore: float | None = None


class AnalyticsSummary(BaseModel):
    totalCases: int
    averageAdmissibilityScore: float
    averageExplainabilityScore: float
    averageReadabilityScore: float
    highRiskCases: int
    forensicTypeBreakdown: dict[str, int]
    dimensionAverages: dict[str, float]
    trend: list[dict[str, Any]]
