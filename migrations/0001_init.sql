-- Empty start: the schema arrives with the first feature (pantry, recipes import).
-- This file only proves migrations run.
CREATE TABLE IF NOT EXISTS app_meta (key TEXT PRIMARY KEY, value TEXT NOT NULL);
