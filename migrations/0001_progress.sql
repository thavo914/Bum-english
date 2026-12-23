CREATE TABLE IF NOT EXISTS learning_progress (
  owner TEXT NOT NULL,
  item TEXT NOT NULL,
  content TEXT NOT NULL,
  revision INTEGER NOT NULL,
  mutation TEXT NOT NULL,
  updated INTEGER NOT NULL,
  PRIMARY KEY (owner, item)
) WITHOUT ROWID;
