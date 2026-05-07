# API Routes

Base URL: `http://localhost:8000`

## Health

`GET /health`

Returns service status.

## Mock Cases

`GET /api/mock-cases`

Returns bundled forensic AI outputs for demonstration.

`GET /api/mock-cases/{case_id}`

Returns one mock case.

## Evaluation

`POST /api/evaluate`

Evaluates a forensic AI output.

Query parameters:

- `use_llm=false`: deterministic engine only
- `use_llm=true`: optional LLM enrichment when configured

Request body:

```json
{
  "title": "Latent Fingerprint Similarity Report",
  "forensicType": "Fingerprint Matching",
  "sourceModel": "RidgeNet-XAI v2.1",
  "confidenceScore": 0.87,
  "conclusion": "The latent print is highly similar to the reference print.",
  "explanationText": "The model compared ridge endings...",
  "metadata": {
    "model_version": "2.1"
  },
  "evidenceReferences": ["R3 ridge map"],
  "statisticalClaims": ["0.8% false positive rate"]
}
```

Response body:

- Overall admissibility score
- Legal risk level
- Daubert factor scores
- Explainability assessment
- Readability assessment
- Cross-examination questions
- Strengths and weaknesses
- Judicial report text

## Cases

`POST /api/cases`

Creates and evaluates a case.

`GET /api/cases`

Lists known case records.

## Reports

`GET /api/evaluations/{case_id}`

Returns a full evaluation.

`GET /api/reports/{case_id}`

Returns judicial report text.

## Analytics

`GET /api/analytics`

Returns aggregate case counts, average scores, high-risk count, forensic type breakdown, dimension averages, and trend points.
