-- A removed item retains a tombstone so an older browser cannot re-import it.
CREATE TABLE IF NOT EXISTS learning_progress (
  owner TEXT NOT NULL,
  item TEXT NOT NULL,
  content TEXT NOT NULL,
  updated INTEGER NOT NULL,
  PRIMARY KEY (owner, item)
);

-- Store one Gemini transcript analysis part at a time. Only the first part carries the source.
CREATE TABLE IF NOT EXISTS transcript_parts (
  owner TEXT NOT NULL,
  id TEXT NOT NULL,
  part INTEGER NOT NULL,
  total INTEGER NOT NULL,
  source TEXT,
  content TEXT NOT NULL,
  updated INTEGER NOT NULL,
  PRIMARY KEY (owner, id, part)
);
