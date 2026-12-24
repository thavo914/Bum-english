-- Only provisioned by the database operator. A learner's first verified
-- sign-in can fill a pending subject, never grant or transfer a role.
CREATE TABLE IF NOT EXISTS study_roles (
  role TEXT PRIMARY KEY CHECK (role IN ('admin', 'bum')),
  email TEXT NOT NULL COLLATE NOCASE UNIQUE CHECK (length(trim(email)) > 0),
  subject TEXT UNIQUE CHECK (subject IS NULL OR length(trim(subject)) > 0),
  CHECK (role = 'bum' OR subject IS NOT NULL)
) WITHOUT ROWID;
