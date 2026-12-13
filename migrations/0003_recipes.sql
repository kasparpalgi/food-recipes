-- Recipes, each owned by one user. Every query filters by user_id.
CREATE TABLE recipes (
	id INTEGER PRIMARY KEY,
	user_id INTEGER NOT NULL REFERENCES users (id) ON DELETE CASCADE,
	title TEXT NOT NULL,
	description TEXT NOT NULL DEFAULT '',
	servings INTEGER,
	prep_min INTEGER,
	cook_min INTEGER,
	source_url TEXT,
	image_url TEXT,
	steps TEXT NOT NULL DEFAULT '', -- one step per line
	notes TEXT NOT NULL DEFAULT '',
	created_at TEXT NOT NULL DEFAULT (datetime('now')),
	updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE INDEX recipes_user ON recipes (user_id, title);

-- amount stays text ("2–3", "½") so nothing is lost; the app scales the numbers in it.
CREATE TABLE ingredients (
	recipe_id INTEGER NOT NULL REFERENCES recipes (id) ON DELETE CASCADE,
	position INTEGER NOT NULL,
	amount TEXT NOT NULL DEFAULT '',
	unit TEXT NOT NULL DEFAULT '',
	food TEXT NOT NULL,
	note TEXT NOT NULL DEFAULT '',
	PRIMARY KEY (recipe_id, position)
);

CREATE TABLE tags (
	id INTEGER PRIMARY KEY,
	user_id INTEGER NOT NULL REFERENCES users (id) ON DELETE CASCADE,
	name TEXT NOT NULL COLLATE NOCASE,
	UNIQUE (user_id, name)
);

CREATE TABLE recipe_tags (
	recipe_id INTEGER NOT NULL REFERENCES recipes (id) ON DELETE CASCADE,
	tag_id INTEGER NOT NULL REFERENCES tags (id) ON DELETE CASCADE,
	PRIMARY KEY (recipe_id, tag_id)
);
