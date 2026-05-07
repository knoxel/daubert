from __future__ import annotations

import os
from typing import Any

from app.schemas import EvaluationResult, ForensicCaseInput


async def enrich_with_llm(case: ForensicCaseInput, result: EvaluationResult) -> dict[str, Any] | None:
    """Optional LLM enrichment hook.

    The deterministic Daubert engine is the product baseline. This hook can add a
    second-pass critique when an API key is configured, but API failures should not
    block core scoring.
    """

    api_key = os.getenv("OPENAI_API_KEY")
    if not api_key:
        return None

    try:
        from openai import AsyncOpenAI
    except ImportError:
        return None

    client = AsyncOpenAI(api_key=api_key)
    model = os.getenv("OPENAI_MODEL", "gpt-4.1-mini")
    prompt = (
        "You are assisting a legal admissibility audit under Daubert. "
        "Review the forensic AI explanation and return concise JSON with keys "
        "additional_legal_concerns, missing_disclosures, and judge_facing_summary. "
        "Do not create new forensic conclusions.\n\n"
        f"Case: {case.title}\n"
        f"Conclusion: {case.conclusion}\n"
        f"Explanation: {case.explanationText}\n"
        f"Deterministic VeriDict score: {result.admissibilityScore}/100\n"
    )

    try:
        response = await client.responses.create(
            model=model,
            input=prompt,
            temperature=0.2,
        )
    except Exception:
        return None

    return {"llmReview": response.output_text}
