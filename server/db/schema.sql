-- Database schema for the Mini Learning Resource Manager (PostgreSQL)

CREATE TABLE IF NOT EXISTS resources (
  id            INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  title         VARCHAR(150)  NOT NULL,
  description   VARCHAR(1000) NOT NULL,
  domain        VARCHAR(30)   NOT NULL
                CHECK (domain IN ('DSA', 'Web Development', 'AI/ML')),
  difficulty    VARCHAR(20)   NOT NULL
                CHECK (difficulty IN ('Beginner', 'Intermediate', 'Advanced')),
  resource_type VARCHAR(20)   NOT NULL
                CHECK (resource_type IN ('Article', 'Video', 'Course', 'Book', 'Documentation', 'Practice')),
  url           VARCHAR(2048) NOT NULL UNIQUE,
  status        VARCHAR(10)   NOT NULL DEFAULT 'pending'
                CHECK (status IN ('pending', 'completed')),
  created_at    TIMESTAMPTZ   NOT NULL DEFAULT NOW(),
  updated_at    TIMESTAMPTZ   NOT NULL DEFAULT NOW()
);

-- The list is filtered by these two columns, so index them together.
CREATE INDEX IF NOT EXISTS idx_resources_domain_difficulty
  ON resources (domain, difficulty);

-- Memory Mode (spaced repetition). Written as ALTER TABLE so that running
-- `npm run db:setup` upgrades an existing table without losing its data.
ALTER TABLE resources
  ADD COLUMN IF NOT EXISTS takeaway         VARCHAR(300),
  ADD COLUMN IF NOT EXISTS review_stage     INTEGER NOT NULL DEFAULT 0,
  ADD COLUMN IF NOT EXISTS last_reviewed_at TIMESTAMPTZ,
  ADD COLUMN IF NOT EXISTS next_review_at   TIMESTAMPTZ;

-- Resources completed before Memory Mode existed start their schedule now.
UPDATE resources
SET last_reviewed_at = NOW(), next_review_at = NOW() + INTERVAL '1 day'
WHERE status = 'completed' AND next_review_at IS NULL;
