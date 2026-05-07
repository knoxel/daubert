# VeriDict Architecture

## Purpose

VeriDict is an evaluation layer between forensic AI systems and courtroom admissibility review. It audits model outputs and explanations against legal, scientific, and readability criteria inspired by Daubert v. Merrell Dow Pharmaceuticals.

## Non-Goals

- No new forensic model training.
- No raw evidence classification.
- No suspect identification, surveillance, or crime prediction.
- No replacement for judicial decision-making or legal advice.

## System Context

```text
Existing forensic AI output
  -> VeriDict intake schema
  -> Daubert Compliance Engine
  -> Explainability + Readability + Bias + Cross-exam analyzers
  -> Judicial-style admissibility report
  -> Dashboard, report, analytics, and remediation views
```

## Frontend Architecture

Technology:

- Next.js App Router
- React
- TailwindCSS
- shadcn-style local primitives
- Framer Motion for restrained page reveal
- Recharts for dashboard visualizations

Main routes:

- `/` overview and platform snapshot
- `/about-daubert` legal foundation
- `/demo-analysis` bundled mock forensic AI outputs
- `/upload` structured report intake
- `/dashboard` active case scoring dashboard
- `/explainability` explanation quality review
- `/cross-examination` adversarial legal questioning
- `/report` judicial-style memorandum
- `/analytics` portfolio-level risk analytics

Core UI components:

- `SiteShell`
- `ThemeToggle`
- `MetricCard`
- `ScoreGauge`
- `RadarScoreChart`
- `DimensionBars`
- `RiskTrendChart`
- `ExplainabilityHeatmap`

Data behavior:

- Uses bundled mock data when `NEXT_PUBLIC_API_URL` is absent.
- Calls FastAPI endpoints when `NEXT_PUBLIC_API_URL` is configured.

## Backend Architecture

Technology:

- FastAPI
- Pydantic
- SQLAlchemy models for PostgreSQL-oriented persistence
- Optional OpenAI API enrichment hook

Primary modules:

- `app.main`: API routes and in-memory demo store
- `app.schemas`: request/response contracts
- `app.data.mock_cases`: demonstration forensic AI outputs
- `app.scoring.engine`: Daubert scoring and report generation
- `app.scoring.explainability`: reasoning quality analysis
- `app.scoring.readability`: courtroom readability analysis
- `app.scoring.llm`: optional LLM second-pass review
- `app.models`: database entities

## Processing Pipeline

1. Intake validates a forensic AI output with fields such as conclusion, confidence score, explanation text, evidence references, statistical claims, and metadata.
2. Explainability analysis evaluates completeness, causal clarity, evidence traceability, uncertainty disclosure, and internal consistency.
3. Readability analysis estimates judge-facing comprehension using sentence complexity, terminology density, ambiguous phrases, and Flesch reading ease.
4. Daubert scoring maps evidence quality into ten measurable dimensions.
5. Cross-examination stress test generates adversarial legal questions and vulnerable response points.
6. Bias and reliability audit identifies overconfidence, missing population disclosures, and hidden assumption risk.
7. Report generator produces a judicial-style memorandum with recommendation and remediation steps.

## Scoring Framework

Ten dimensions are scored from `0` to `10` and weighted into a `0` to `100` admissibility score:

- Testability
- Explainability
- Transparency
- Error Rate Disclosure
- Reproducibility
- Scientific Validity
- Methodological Clarity
- Peer Review Support
- Bias Risk Control
- Confidence Calibration

Daubert factor mapping:

- Testability: testability, methodological clarity
- Peer Review / Publication: peer review support, scientific validity
- Known Error Rates: error-rate disclosure, confidence calibration
- Standards & Controls: reproducibility, transparency, methodological clarity
- General Scientific Acceptance: scientific validity, peer review support, bias risk control

## AI-Assisted Analysis

The deterministic engine is the baseline. Optional LLM review can add:

- Missing disclosure critique
- Judge-facing summaries
- Legal concern summarization
- Cross-examination question expansion

The LLM path must not create new forensic conclusions.

## Security and Governance

- Treat uploaded forensic reports as sensitive legal material.
- Store full report JSON separately from derived scores.
- Maintain audit logs for scoring version, model version, prompt version, and report generation time.
- Require human legal review before any courtroom use.
