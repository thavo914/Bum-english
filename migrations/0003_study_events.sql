-- Short-lived milestones only. No progress JSON, learner text or answer choices.
CREATE TABLE IF NOT EXISTS study_events (
  id INTEGER PRIMARY KEY,
  owner TEXT NOT NULL,
  recorded INTEGER NOT NULL,
  subject TEXT NOT NULL CHECK (subject IN ('english', 'math')),
  action TEXT NOT NULL,
  resource TEXT,
  step TEXT,
  amount INTEGER,
  total INTEGER
);
CREATE INDEX IF NOT EXISTS study_events_expiry ON study_events(recorded);
CREATE INDEX IF NOT EXISTS study_events_feed ON study_events(owner, recorded, id);
