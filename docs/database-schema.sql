CREATE TABLE cases (
  id VARCHAR(64) PRIMARY KEY,
  title VARCHAR(240) NOT NULL,
  forensic_type VARCHAR(120) NOT NULL,
  uploaded_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  source_model VARCHAR(180) NOT NULL,
  conclusion TEXT NOT NULL,
  confidence_score DOUBLE PRECISION,
  explanation_text TEXT NOT NULL,
  metadata_json JSONB NOT NULL DEFAULT '{}'::jsonb,
  evidence_references JSONB NOT NULL DEFAULT '[]'::jsonb,
  statistical_claims JSONB NOT NULL DEFAULT '[]'::jsonb
);

CREATE INDEX idx_cases_forensic_type ON cases (forensic_type);
CREATE INDEX idx_cases_uploaded_at ON cases (uploaded_at);

CREATE TABLE evaluations (
  id BIGSERIAL PRIMARY KEY,
  case_id VARCHAR(64) NOT NULL REFERENCES cases(id) ON DELETE CASCADE,
  explainability_score DOUBLE PRECISION NOT NULL,
  readability_score DOUBLE PRECISION NOT NULL,
  bias_risk VARCHAR(40) NOT NULL,
  reproducibility_score DOUBLE PRECISION NOT NULL,
  legal_risk_level VARCHAR(40) NOT NULL,
  admissibility_score DOUBLE PRECISION NOT NULL,
  result_json JSONB NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_evaluations_case_id ON evaluations (case_id);
CREATE INDEX idx_evaluations_legal_risk ON evaluations (legal_risk_level);
CREATE INDEX idx_evaluations_score ON evaluations (admissibility_score);

CREATE TABLE cross_examinations (
  id BIGSERIAL PRIMARY KEY,
  evaluation_id BIGINT NOT NULL REFERENCES evaluations(id) ON DELETE CASCADE,
  generated_questions JSONB NOT NULL,
  weak_responses JSONB NOT NULL,
  challenge_likelihood VARCHAR(40) NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_cross_examinations_evaluation_id ON cross_examinations (evaluation_id);
CREATE INDEX idx_cross_examinations_challenge ON cross_examinations (challenge_likelihood);

CREATE TABLE scoring_runs (
  id BIGSERIAL PRIMARY KEY,
  evaluation_id BIGINT NOT NULL REFERENCES evaluations(id) ON DELETE CASCADE,
  engine_version VARCHAR(80) NOT NULL,
  llm_model VARCHAR(120),
  prompt_version VARCHAR(80),
  deterministic BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
