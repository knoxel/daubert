from app.data.mock_cases import MOCK_CASES
from app.scoring.engine import evaluate_case


def test_scoring_produces_report_for_mock_case() -> None:
    result = evaluate_case(MOCK_CASES[0])

    assert result.admissibilityScore > 0
    assert len(result.dimensions) == 10
    assert len(result.daubertFactors) == 5
    assert "VERIDICT ADMISSIBILITY MEMORANDUM" in result.judicialReport


def test_weak_case_has_material_legal_concerns() -> None:
    result = evaluate_case(MOCK_CASES[-1])

    assert result.admissibilityScore < 70
    assert result.legalConcerns
    assert result.explainability.unsupportedConclusions
