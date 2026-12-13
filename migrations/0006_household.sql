-- Who sees whose recipes: everyone with the same household. NULL matches nobody, not even itself.
ALTER TABLE users ADD COLUMN household TEXT;
UPDATE users SET household = lower(hex(randomblob(16)));
CREATE INDEX users_household ON users (household);

-- An invitation joins you to the household its sender is in when you accept, so one from
-- somebody who has since been removed opens nothing. Like sessions, only the token's SHA-256.
CREATE TABLE invites (
	id INTEGER PRIMARY KEY,
	user_id INTEGER NOT NULL REFERENCES users (id) ON DELETE CASCADE, -- the sender
	email TEXT NOT NULL COLLATE NOCASE,
	token_hash TEXT NOT NULL UNIQUE,
	expires_at INTEGER NOT NULL,
	UNIQUE (user_id, email)
);

CREATE TABLE resets (
	token_hash TEXT PRIMARY KEY,
	user_id INTEGER NOT NULL REFERENCES users (id) ON DELETE CASCADE,
	expires_at INTEGER NOT NULL
);

-- Wrong passwords in a row per email, with or without an account. last_at stops moving once locked.
CREATE TABLE login_fails (
	email TEXT PRIMARY KEY COLLATE NOCASE,
	fails INTEGER NOT NULL DEFAULT 1,
	last_at INTEGER NOT NULL
);
