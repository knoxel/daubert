from __future__ import annotations

from datetime import datetime, timezone
from uuid import uuid4

from fastapi import FastAPI, HTTPException, Query
from fastapi.middleware.cors import CORSMiddleware

from app.data.mock_cases import MOCK_CASES
from app.schemas import AnalyticsSummary, CaseRecord, EvaluationResult, ForensicCaseInput
from app.scoring.engine import aggregate_analytics, evaluate_case
from app.scoring.llm import enrich_with_llm


app = FastAPI(
    title="VeriDict Daubert Compliance API",
    description="Evaluation layer for forensic AI explanations under Daubert admissibility factors.",
    version="0.1.0",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000", "http://127.0.0.1:3000", "*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

CASES: dict[str, ForensicCaseInput] = {case.id or f"mock-{index}": case for index, case in enumerate(MOCK_CASES)}
EVALUATIONS: dict[str, EvaluationResult] = {}


def _ensure_mock_evaluations() -> None:
    for case_id, case in CASES.items():
        if case_id not in EVALUATIONS:
            evaluated = evaluate_case(case)
            EVALUATIONS[evaluated.caseId] = evaluated


@app.on_event("startup")
async def startup() -> None:
    _ensure_mock_evaluations()


@app.get("/health")
async def health() -> dict[str, str]:
    return {"status": "ok", "service": "veridict-api"}


@app.get("/api/mock-cases", response_model=list[ForensicCaseInput])
async def list_mock_cases() -> list[ForensicCaseInput]:
    return list(CASES.values())


@app.get("/api/mock-cases/{case_id}", response_model=ForensicCaseInput)
async def get_mock_case(case_id: str) -> ForensicCaseInput:
    if case_id not in CASES:
        raise HTTPException(status_code=404, detail="Mock case not found")
    return CASES[case_id]


@app.post("/api/evaluate", response_model=EvaluationResult)
async def evaluate(payload: ForensicCaseInput, use_llm: bool = Query(default=False)) -> EvaluationResult:
    if payload.id is None:
        payload.id = f"case-{uuid4().hex[:10]}"
    if payload.uploadedAt is None:
        payload.uploadedAt = datetime.now(timezone.utc)
    result = evaluate_case(payload)
    if use_llm:
        extra = await enrich_with_llm(payload, result)
        if extra:
            result.legalConcerns.append(f"LLM second-pass review: {extra['llmReview']}")
    EVALUATIONS[result.caseId] = result
    CASES[result.caseId] = payload
    return result


@app.post("/api/cases", response_model=EvaluationResult)
async def create_case(payload: ForensicCaseInput, use_llm: bool = Query(default=False)) -> EvaluationResult:
    return await evaluate(payload, use_llm=use_llm)


@app.get("/api/cases", response_model=list[CaseRecord])
async def list_cases() -> list[CaseRecord]:
    _ensure_mock_evaluations()
    records: list[CaseRecord] = []
    for case_id, case in CASES.items():
        evaluation = EVALUATIONS.get(case_id)
        records.append(
            CaseRecord(
                id=case_id,
                title=case.title,
                forensicType=case.forensicType,
                uploadedAt=case.uploadedAt or datetime.now(timezone.utc),
                sourceModel=case.sourceModel,
                admissibilityScore=evaluation.admissibilityScore if evaluation else None,
            )
        )
    return records


@app.get("/api/evaluations/{case_id}", response_model=EvaluationResult)
async def get_evaluation(case_id: str) -> EvaluationResult:
    _ensure_mock_evaluations()
    if case_id not in EVALUATIONS:
        if case_id in CASES:
            result = evaluate_case(CASES[case_id])
            EVALUATIONS[case_id] = result
            return result
        raise HTTPException(status_code=404, detail="Evaluation not found")
    return EVALUATIONS[case_id]


@app.get("/api/reports/{case_id}")
async def get_report(case_id: str) -> dict[str, str]:
    evaluation = await get_evaluation(case_id)
    return {"caseId": case_id, "report": evaluation.judicialReport}


@app.get("/api/analytics", response_model=AnalyticsSummary)
async def analytics() -> AnalyticsSummary:
    _ensure_mock_evaluations()
    return AnalyticsSummary(**aggregate_analytics(list(EVALUATIONS.values())))
