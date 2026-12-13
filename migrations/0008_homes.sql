-- Homes replace users.household: one person can be in several, each shared with other people.
-- A home has its own week plan, shopping list and pantry. Stars and made days stay each person's.
CREATE TABLE homes (
	id INTEGER PRIMARY KEY,
	name TEXT NOT NULL
);
CREATE TABLE members (
	home_id INTEGER NOT NULL REFERENCES homes (id) ON DELETE CASCADE,
	user_id INTEGER NOT NULL REFERENCES users (id) ON DELETE CASCADE,
	PRIMARY KEY (home_id, user_id)
);
CREATE INDEX members_user ON members (user_id);

-- Each household becomes a home with the id and the name ("mari") of its first member.
UPDATE users SET household = 'alone-' || id WHERE household IS NULL;
INSERT INTO homes (id, name)
	SELECT id, substr(email, 1, instr(email, '@') - 1) FROM users
	WHERE id IN (SELECT MIN(id) FROM users GROUP BY household);
INSERT INTO members (home_id, user_id)
	SELECT (SELECT MIN(o.id) FROM users o WHERE o.household = u.household), u.id FROM users u;

-- The homes that see a recipe. Who added it (recipes.user_id) is in each of them.
CREATE TABLE recipe_homes (
	recipe_id INTEGER NOT NULL REFERENCES recipes (id) ON DELETE CASCADE,
	home_id INTEGER NOT NULL REFERENCES homes (id) ON DELETE CASCADE,
	PRIMARY KEY (recipe_id, home_id)
);
CREATE INDEX recipe_homes_home ON recipe_homes (home_id);
INSERT INTO recipe_homes (recipe_id, home_id)
	SELECT r.id, m.home_id FROM recipes r JOIN members m ON m.user_id = r.user_id;

-- An invitation is to one home. Asked twice by two people, the newer one stays.
CREATE TABLE new_invites (
	id INTEGER PRIMARY KEY,
	home_id INTEGER NOT NULL REFERENCES homes (id) ON DELETE CASCADE,
	user_id INTEGER NOT NULL REFERENCES users (id) ON DELETE CASCADE, -- the sender
	email TEXT NOT NULL COLLATE NOCASE,
	token_hash TEXT NOT NULL UNIQUE,
	expires_at INTEGER NOT NULL,
	UNIQUE (home_id, email)
);
INSERT OR IGNORE INTO new_invites
	SELECT i.id, m.home_id, i.user_id, i.email, i.token_hash, i.expires_at
	FROM invites i JOIN members m ON m.user_id = i.user_id ORDER BY i.expires_at DESC;
DROP TABLE invites;
ALTER TABLE new_invites RENAME TO invites;

-- The lists of people who shared a household become one; the same food is one line.
CREATE TABLE new_shopping (
	id INTEGER PRIMARY KEY,
	home_id INTEGER NOT NULL REFERENCES homes (id) ON DELETE CASCADE,
	key TEXT NOT NULL, -- what counts as the same food: "sibulat" and "onion" are both "sibul"
	name TEXT NOT NULL,
	amount TEXT NOT NULL DEFAULT '', -- "1,5 kg + 2–3", '' when nobody said how much
	ticked INTEGER NOT NULL DEFAULT 0,
	UNIQUE (home_id, key)
);
-- A ticked line is already bought, so its amount does not count.
INSERT INTO new_shopping
	SELECT MIN(s.id), m.home_id, s.key, s.name,
		COALESCE(group_concat(CASE WHEN NOT s.ticked THEN NULLIF(s.amount, '') END, ' + '), ''),
		MIN(s.ticked)
	FROM shopping s JOIN members m ON m.user_id = s.user_id GROUP BY m.home_id, s.key;
DROP TABLE shopping;
ALTER TABLE new_shopping RENAME TO shopping;

CREATE TABLE new_plan (
	id INTEGER PRIMARY KEY,
	home_id INTEGER NOT NULL REFERENCES homes (id) ON DELETE CASCADE,
	recipe_id INTEGER NOT NULL REFERENCES recipes (id) ON DELETE CASCADE,
	day TEXT NOT NULL,
	servings INTEGER, -- NULL: as the recipe is written
	listed INTEGER NOT NULL DEFAULT 0, -- already on the shopping list, so it is not added twice
	UNIQUE (home_id, day, recipe_id)
);
INSERT INTO new_plan
	SELECT MIN(p.id), m.home_id, p.recipe_id, p.day, MAX(p.servings), MAX(p.listed)
	FROM plan p JOIN members m ON m.user_id = p.user_id GROUP BY m.home_id, p.day, p.recipe_id;
DROP TABLE plan;
ALTER TABLE new_plan RENAME TO plan;

CREATE TABLE new_pantry (
	id INTEGER PRIMARY KEY,
	home_id INTEGER NOT NULL REFERENCES homes (id) ON DELETE CASCADE,
	key TEXT NOT NULL,
	name TEXT NOT NULL,
	amount TEXT NOT NULL DEFAULT '',
	always INTEGER NOT NULL DEFAULT 0, -- always at home, so recipes don't put it on the shopping list
	expires TEXT, -- YYYY-MM-DD
	UNIQUE (home_id, key)
);
INSERT INTO new_pantry
	SELECT MIN(p.id), m.home_id, p.key, p.name,
		COALESCE(group_concat(NULLIF(p.amount, ''), ' + '), ''), MAX(p.always), MIN(p.expires)
	FROM pantry p JOIN members m ON m.user_id = p.user_id GROUP BY m.home_id, p.key;
DROP TABLE pantry;
ALTER TABLE new_pantry RENAME TO pantry;

DROP INDEX users_household;
ALTER TABLE users DROP COLUMN household;
