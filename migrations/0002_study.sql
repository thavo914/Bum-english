CREATE TABLE IF NOT EXISTS study_cards (
  owner TEXT NOT NULL,
  id TEXT NOT NULL,
  content TEXT NOT NULL,
  signature TEXT NOT NULL,
  archived INTEGER NOT NULL DEFAULT 0,
  updated INTEGER NOT NULL,
  PRIMARY KEY (owner, id)
);
CREATE UNIQUE INDEX IF NOT EXISTS study_distinct ON study_cards(owner, signature) WHERE archived = 0;

CREATE TABLE IF NOT EXISTS study_reviews (
  owner TEXT NOT NULL,
  id TEXT NOT NULL,
  rep INTEGER NOT NULL,
  day TEXT NOT NULL,
  reviewed INTEGER NOT NULL,
  rating INTEGER NOT NULL,
  state TEXT NOT NULL,
  PRIMARY KEY (owner, id, rep)
);
CREATE INDEX IF NOT EXISTS study_history ON study_reviews(owner, day, rep);
