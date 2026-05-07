# Deployment Instructions

## Local Development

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

Set this for full-stack local mode:

```bash
NEXT_PUBLIC_API_URL=http://127.0.0.1:8000
```

## PostgreSQL

Create a database and run `docs/database-schema.sql`, then set:

```bash
DATABASE_URL=postgresql+psycopg://user:password@host:5432/veridict
```

The current API uses an in-memory demo store for fast MVP iteration. The SQLAlchemy models and SQL schema define the production persistence boundary.

## Optional LLM

Set:

```bash
OPENAI_API_KEY=...
OPENAI_MODEL=...
```

The LLM path is additive and should never replace deterministic scoring. Prompts must instruct the model not to generate new forensic conclusions.

## Vercel Frontend

1. Set project root to `frontend`.
2. Configure `NEXT_PUBLIC_API_URL` to the deployed backend URL.
3. Build command: `npm run build`.
4. Output: Next.js default.

## Railway or Render Backend

1. Set service root to `backend`.
2. Install command: `pip install -r requirements.txt`.
3. Start command: `uvicorn app.main:app --host 0.0.0.0 --port $PORT`.
4. Configure `DATABASE_URL`, `OPENAI_API_KEY`, and CORS origins for production.

## Production Hardening

- Replace in-memory storage with SQLAlchemy repository methods.
- Add authentication and role-based case access.
- Encrypt sensitive report storage.
- Add immutable audit logs for scoring versions and prompt versions.
- Add file malware scanning if PDF or document uploads are enabled.
- Add export controls for reports and case bundles.
