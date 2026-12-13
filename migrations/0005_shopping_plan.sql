-- One line per food: adding a food that is already there sums the amounts (worker/foods.ts).
CREATE TABLE shopping (
	id INTEGER PRIMARY KEY,
	user_id INTEGER NOT NULL REFERENCES users (id) ON DELETE CASCADE,
	key TEXT NOT NULL, -- what counts as the same food: "sibulat" and "onion" are both "sibul"
	name TEXT NOT NULL,
	amount TEXT NOT NULL DEFAULT '', -- "1,5 kg + 2–3", '' when nobody said how much
	ticked INTEGER NOT NULL DEFAULT 0,
	UNIQUE (user_id, key)
);

-- Dishes on days (YYYY-MM-DD). listed = already on the shopping list, so it is not added twice.
CREATE TABLE plan (
	id INTEGER PRIMARY KEY,
	user_id INTEGER NOT NULL REFERENCES users (id) ON DELETE CASCADE,
	recipe_id INTEGER NOT NULL REFERENCES recipes (id) ON DELETE CASCADE,
	day TEXT NOT NULL,
	servings INTEGER, -- NULL: as the recipe is written
	listed INTEGER NOT NULL DEFAULT 0,
	UNIQUE (user_id, day, recipe_id)
);
