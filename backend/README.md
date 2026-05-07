# VeriDict Backend

The FastAPI backend exposes mock forensic AI reports, evaluates submitted reports, and returns judicial-style admissibility analyses.

## API

- `GET /health`
- `GET /api/mock-cases`
- `GET /api/mock-cases/{case_id}`
- `POST /api/evaluate`
- `POST /api/cases`
- `GET /api/evaluations/{case_id}`
- `GET /api/reports/{case_id}`
- `GET /api/analytics`

The deterministic scoring engine is the default path. Optional LLM enrichment can be added by setting `OPENAI_API_KEY` and passing `use_llm=true` to supported endpoints.
