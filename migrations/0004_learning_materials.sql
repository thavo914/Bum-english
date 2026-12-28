-- Shared, account-independent teaching material. Never insert into progress,
-- study_cards, study_reviews, roles or events during a curriculum import.
CREATE TABLE IF NOT EXISTS learning_materials (
  course_id TEXT NOT NULL,
  id TEXT NOT NULL,
  kind TEXT NOT NULL CHECK (kind IN ('vocab','grammar','structure')),
  level TEXT NOT NULL CHECK (level IN ('A2','B1')),
  source_date TEXT NOT NULL,
  content TEXT NOT NULL CHECK (json_valid(content)),
  signature TEXT NOT NULL,
  PRIMARY KEY (course_id, id)
) WITHOUT ROWID;
