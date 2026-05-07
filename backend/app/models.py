from __future__ import annotations

from datetime import datetime

from sqlalchemy import JSON, DateTime, Float, ForeignKey, String, Text, func
from sqlalchemy.orm import DeclarativeBase, Mapped, mapped_column, relationship


class Base(DeclarativeBase):
    pass


class Case(Base):
    __tablename__ = "cases"

    id: Mapped[str] = mapped_column(String(64), primary_key=True)
    title: Mapped[str] = mapped_column(String(240), nullable=False)
    forensic_type: Mapped[str] = mapped_column(String(120), nullable=False, index=True)
    uploaded_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=func.now(), nullable=False)
    source_model: Mapped[str] = mapped_column(String(180), nullable=False)
    conclusion: Mapped[str] = mapped_column(Text, nullable=False)
    confidence_score: Mapped[float | None] = mapped_column(Float)
    explanation_text: Mapped[str] = mapped_column(Text, nullable=False)
    metadata_json: Mapped[dict] = mapped_column(JSON, default=dict)
    evidence_references: Mapped[list] = mapped_column(JSON, default=list)
    statistical_claims: Mapped[list] = mapped_column(JSON, default=list)

    evaluations: Mapped[list["Evaluation"]] = relationship(back_populates="case", cascade="all, delete-orphan")


class Evaluation(Base):
    __tablename__ = "evaluations"

    id: Mapped[int] = mapped_column(primary_key=True, autoincrement=True)
    case_id: Mapped[str] = mapped_column(ForeignKey("cases.id", ondelete="CASCADE"), index=True)
    explainability_score: Mapped[float] = mapped_column(Float, nullable=False)
    readability_score: Mapped[float] = mapped_column(Float, nullable=False)
    bias_risk: Mapped[str] = mapped_column(String(40), nullable=False)
    reproducibility_score: Mapped[float] = mapped_column(Float, nullable=False)
    legal_risk_level: Mapped[str] = mapped_column(String(40), nullable=False)
    admissibility_score: Mapped[float] = mapped_column(Float, nullable=False)
    result_json: Mapped[dict] = mapped_column(JSON, nullable=False)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=func.now(), nullable=False)

    case: Mapped[Case] = relationship(back_populates="evaluations")
    cross_examinations: Mapped[list["CrossExamination"]] = relationship(back_populates="evaluation", cascade="all, delete-orphan")


class CrossExamination(Base):
    __tablename__ = "cross_examinations"

    id: Mapped[int] = mapped_column(primary_key=True, autoincrement=True)
    evaluation_id: Mapped[int] = mapped_column(ForeignKey("evaluations.id", ondelete="CASCADE"), index=True)
    generated_questions: Mapped[list] = mapped_column(JSON, nullable=False)
    weak_responses: Mapped[list] = mapped_column(JSON, nullable=False)
    challenge_likelihood: Mapped[str] = mapped_column(String(40), nullable=False)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=func.now(), nullable=False)

    evaluation: Mapped[Evaluation] = relationship(back_populates="cross_examinations")
