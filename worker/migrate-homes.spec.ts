// Migration 0008: households with people and lists in them become homes, nothing lost.
import { readdirSync, readFileSync } from 'node:fs';
import { DatabaseSync } from 'node:sqlite';
import { expect, it } from 'vitest';

it('turns households into homes and puts their lists together', () => {
	const db = new DatabaseSync(':memory:');
	const run = (f: string) => db.exec(readFileSync(`migrations/${f}`, 'utf8'));
	const files = readdirSync('migrations').sort();
	files.filter((f) => f < '0008').forEach(run);
	db.exec(`
		INSERT INTO users (id, email, pass_hash, household) VALUES
			(1, 'me@x.ee', 'x', 'a'), (2, 'solo@x.ee', 'x', 'b'), (3, 'mari@x.ee', 'x', 'a'),
			(4, 'null1@x.ee', 'x', NULL), (5, 'null2@x.ee', 'x', NULL);
		INSERT INTO recipes (id, user_id, title) VALUES (1, 1, 'Soup'), (2, 3, 'Pie'), (3, 2, 'Tea');
		INSERT INTO invites (user_id, email, token_hash, expires_at) VALUES
			(1, 'new@x.ee', 'old', 1), (3, 'new@x.ee', 'newer', 2);
		INSERT INTO shopping (user_id, key, name, amount, ticked) VALUES
			(1, 'piim', 'piim', '1 l', 0), (3, 'piim', 'piim', '2 l', 0), (2, 'piim', 'piim', '9 l', 0),
			(1, 'sool', 'sool', '1 kg', 1), (3, 'sool', 'sool', '2 kg', 0);
		INSERT INTO plan (user_id, recipe_id, day, listed) VALUES
			(1, 1, '2026-12-14', 0), (3, 1, '2026-12-14', 1), (3, 2, '2026-12-15', 0);
		INSERT INTO pantry (user_id, key, name, always, expires) VALUES
			(1, 'sool', 'sool', 0, NULL), (3, 'sool', 'sool', 1, '2027-01-01');`);
	files.filter((f) => f >= '0008').forEach(run);

	const all = (sql: string) =>
		db
			.prepare(sql)
			.all()
			.map((r) => Object.values(r));
	expect(all('SELECT id, name FROM homes')).toEqual([
		[1, 'me'],
		[2, 'solo'],
		[4, 'null1'],
		[5, 'null2']
	]);
	expect(all('SELECT home_id, user_id FROM members ORDER BY 2')).toEqual([
		[1, 1],
		[2, 2],
		[1, 3],
		[4, 4],
		[5, 5]
	]);
	expect(all('SELECT * FROM recipe_homes ORDER BY 1')).toEqual([
		[1, 1],
		[2, 1],
		[3, 2]
	]);
	expect(all('SELECT home_id, token_hash FROM invites')).toEqual([[1, 'newer']]);
	expect(all('SELECT home_id, key, amount, ticked FROM shopping ORDER BY 1, 2')).toEqual([
		[1, 'piim', '1 l + 2 l', 0],
		[1, 'sool', '2 kg', 0],
		[2, 'piim', '9 l', 0]
	]);
	expect(all('SELECT home_id, recipe_id, day, listed FROM plan ORDER BY day')).toEqual([
		[1, 1, '2026-12-14', 1],
		[1, 2, '2026-12-15', 0]
	]);
	expect(all('SELECT home_id, key, always, expires FROM pantry')).toEqual([
		[1, 'sool', 1, '2027-01-01']
	]);
});
