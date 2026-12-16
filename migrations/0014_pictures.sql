-- A picture can belong to a step: step is the step's line, from 0. NULL: the recipe's own.
ALTER TABLE images ADD COLUMN step INTEGER;

-- Pictures elsewhere on the web, beyond the first one (recipes.image_url), each for the recipe
-- (step NULL) or for one of its steps.
CREATE TABLE picture_links (
	recipe_id INTEGER NOT NULL REFERENCES recipes (id) ON DELETE CASCADE,
	position INTEGER NOT NULL,
	url TEXT NOT NULL,
	step INTEGER,
	PRIMARY KEY (recipe_id, position)
);
