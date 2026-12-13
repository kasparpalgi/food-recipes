-- A recipe's own text in the other language (worker/translate.ts). body: JSON, or 'null' when
-- the recipe is in that language already. Saving the recipe deletes its rows.
CREATE TABLE translations (
	recipe_id INTEGER NOT NULL REFERENCES recipes (id) ON DELETE CASCADE,
	lang TEXT NOT NULL,
	body TEXT NOT NULL,
	PRIMARY KEY (recipe_id, lang)
);
