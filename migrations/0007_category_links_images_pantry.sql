-- The one shelf a recipe sits on; '' = none. Everything else that describes it is a tag.
ALTER TABLE recipes ADD COLUMN category TEXT NOT NULL DEFAULT '';

-- The doc/recipes/kukeseen folder came in as the tag "chanterelles". It is a category now.
UPDATE recipes SET category = 'Kukeseened' WHERE id IN (
	SELECT rt.recipe_id FROM recipe_tags rt JOIN tags t ON t.id = rt.tag_id WHERE t.name = 'chanterelles'
);
DELETE FROM recipe_tags WHERE tag_id IN (SELECT id FROM tags WHERE name = 'chanterelles');
DELETE FROM tags WHERE name = 'chanterelles';

-- Any number of links, each with a comment. Replaces recipes.source_url.
CREATE TABLE links (
	recipe_id INTEGER NOT NULL REFERENCES recipes (id) ON DELETE CASCADE,
	position INTEGER NOT NULL,
	url TEXT NOT NULL,
	comment TEXT NOT NULL DEFAULT '',
	PRIMARY KEY (recipe_id, position)
);
INSERT INTO links (recipe_id, position, url)
	SELECT id, 0, source_url FROM recipes WHERE source_url <> '';
ALTER TABLE recipes DROP COLUMN source_url;

-- Uploaded pictures. The file is in R2 under `key`; worker/images.ts deletes both together.
CREATE TABLE images (
	id INTEGER PRIMARY KEY,
	recipe_id INTEGER NOT NULL REFERENCES recipes (id) ON DELETE CASCADE,
	key TEXT NOT NULL UNIQUE
);
CREATE INDEX images_recipe ON images (recipe_id);

-- What I have at home. key: the same food, as on the shopping list (worker/foods.ts).
CREATE TABLE pantry (
	id INTEGER PRIMARY KEY,
	user_id INTEGER NOT NULL REFERENCES users (id) ON DELETE CASCADE,
	key TEXT NOT NULL,
	name TEXT NOT NULL,
	amount TEXT NOT NULL DEFAULT '',
	always INTEGER NOT NULL DEFAULT 0, -- always at home, so recipes don't put it on the shopping list
	expires TEXT, -- YYYY-MM-DD
	UNIQUE (user_id, key)
);
