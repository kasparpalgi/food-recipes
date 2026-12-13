-- Stars (1–5) and the days a dish was made. Per user, so shared recipes (013) keep each cook's own.
CREATE TABLE ratings (
	user_id INTEGER NOT NULL REFERENCES users (id) ON DELETE CASCADE,
	recipe_id INTEGER NOT NULL REFERENCES recipes (id) ON DELETE CASCADE,
	stars INTEGER NOT NULL CHECK (stars BETWEEN 1 AND 5),
	PRIMARY KEY (user_id, recipe_id)
);

-- One row per day a dish was made; cooked_on is YYYY-MM-DD in the cook's own time zone.
CREATE TABLE cooked (
	user_id INTEGER NOT NULL REFERENCES users (id) ON DELETE CASCADE,
	recipe_id INTEGER NOT NULL REFERENCES recipes (id) ON DELETE CASCADE,
	cooked_on TEXT NOT NULL,
	PRIMARY KEY (user_id, recipe_id, cooked_on)
);
