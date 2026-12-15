-- Who sees a recipe. public: everyone who shares a home with who added it, in every home, and
-- anyone with its link. homes: only the homes in recipe_homes. me: only who added it.
ALTER TABLE recipes ADD COLUMN visibility TEXT NOT NULL DEFAULT 'public'
	CHECK (visibility IN ('public', 'homes', 'me'));
