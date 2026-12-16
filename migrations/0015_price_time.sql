-- When a home last set a food's price, shown as "2 p tagasi". Older prices count from this migration.
ALTER TABLE prices ADD COLUMN at TEXT;
UPDATE prices SET at = datetime('now');
