-- Which shops a home chooses from: a key of SHOPS in src/lib/shops.ts.
ALTER TABLE homes ADD COLUMN shops TEXT NOT NULL DEFAULT 'ee';

-- Where a home buys a food and what it costs there. key: as on the shopping list (worker/foods.ts).
CREATE TABLE prices (
	home_id INTEGER NOT NULL REFERENCES homes (id) ON DELETE CASCADE,
	key TEXT NOT NULL,
	shop TEXT NOT NULL DEFAULT '', -- '' when nobody said
	cents INTEGER, -- NULL: only the shop is known
	per TEXT NOT NULL DEFAULT '', -- what the cents buy: "1 kg", "10"
	PRIMARY KEY (home_id, key)
);
