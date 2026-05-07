# VeriDict

VeriDict is a legal evaluation platform for forensic AI evidence. It does not generate forensic conclusions from raw evidence. Instead, it audits outputs from existing forensic AI systems and evaluates whether their explanations are likely to survive judicial scrutiny under the Daubert standard.

## What It Includes

- Next.js frontend with dashboards, report views, mock forensic cases, and courtroom stress-test UI.
- FastAPI backend with a deterministic Daubert Compliance Engine.
- Optional LLM extension point for AI-assisted legal and explainability critique.
- PostgreSQL-oriented schema, API route design, deployment notes, MVP roadmap, and future research directions.

## Project Structure

```text
backend/   FastAPI API, scoring engine, mock cases, database models
frontend/  Next.js app, TailwindCSS UI, Recharts visual analytics
docs/      Architecture, schema, roadmap, deployment, research notes
```

## Quick Start

Backend:

```bash
cd backend
python -m venv .venv
.venv\Scripts\activate
pip install -r requirements.txt
uvicorn app.main:app --reload --port 8000
```

Frontend:

```bash
cd frontend
npm install
npm run dev
```

Open `http://127.0.0.1:3001`. The frontend can run with bundled demo data, and will call `NEXT_PUBLIC_API_URL` when configured.

## Environment Variables

Backend:

```bash
OPENAI_API_KEY=optional
OPENAI_MODEL=optional
DATABASE_URL=postgresql+psycopg://user:password@host:5432/veridict
```

Frontend:

```bash
NEXT_PUBLIC_API_URL=http://localhost:8000
```

## Legal Scope

VeriDict is a research and decision-support prototype. It is not legal advice and does not determine admissibility on behalf of a court. The system operationalizes Daubert factors into measurable review dimensions for auditing and documentation.
