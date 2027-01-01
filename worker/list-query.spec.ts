// The filter SQL, run on a real SQLite with the real migrations.
import { beforeAll, describe, expect, it } from 'vitest';
import { readdirSync, readFileSync } from 'node:fs';
import { DatabaseSync } from 'node:sqlite';
import { readFilters } from '../src/lib/filters';
import { listQuery } from './list-query';

const db = new DatabaseSync(':memory:');
const daysAgo = (n: number) => new Date(Date.now() - n * 86_400_000).toISOString().slice(0, 10);

// title, prep, cook, tags, stars, made days ago
const RECIPES: [string, number | null, number | null, string[], number | null, number[]][] = [
	['Salad', 10, null, ['easy', 'no cooking'], 5, [2]],
	['Quiche', 15, 40, ['oven'], 4, [40]],
	['Omelette', 5, 10, ['stove', 'easy'], null, []],
	['Bigos', 30, 180, ['stove', 'start the day before'], 3, [100, 5]],
	['Pickles 50%', null, null, ['season'], null, []]
];

beforeAll(() => {
	for (const f of readdirSync('migrations').sort())
		db.exec(readFileSync(`migrations/${f}`, 'utf8'));
	// Home 1 is mine and family's, home 2 theirs.
	db.exec(`INSERT INTO users (id, email, pass_hash)
		VALUES (1, 'me', 'x'), (2, 'them', 'x'), (3, 'family', 'x');
		INSERT INTO homes (id, name) VALUES (1, 'a'), (2, 'b');
		INSERT INTO members VALUES (1, 1), (2, 2), (1, 3)`);
	RECIPES.forEach(([title, prep, cook, tags, stars, made], n) => {
		const id = n + 1;
		db.prepare(
			`INSERT INTO recipes (id, user_id, title, prep_min, cook_min, visibility)
			 VALUES (?, 1, ?, ?, ?, 'homes')`
		).run(id, title, prep, cook);
		db.prepare('INSERT INTO recipe_homes VALUES (?, 1)').run(id);
		for (const t of tags) {
			db.prepare('INSERT OR IGNORE INTO tags (user_id, name) VALUES (1, ?)').run(t);
			db.prepare(
				'INSERT INTO recipe_tags SELECT ?, id FROM tags WHERE user_id = 1 AND name = ?'
			).run(id, t);
		}
		if (stars) db.prepare('INSERT INTO ratings VALUES (1, ?, ?)').run(id, stars);
		for (const d of made) db.prepare('INSERT INTO cooked VALUES (1, ?, ?)').run(id, daysAgo(d));
	});
	// Their rating and cooking must not leak into my list.
	db.prepare('INSERT INTO ratings VALUES (2, 3, 5)').run();
	db.prepare('INSERT INTO cooked VALUES (2, 3, ?)').run(daysAgo(0));
	// Family: Omelette 5, Salad 2.
	db.prepare('INSERT INTO ratings VALUES (3, 3, 5), (3, 1, 2)').run();
});

function titles(query: string, id = 1, home = 1) {
	const { sql, params } = listQuery({ id, home }, readFilters(new URLSearchParams(query)), 'et');
	return db
		.prepare(sql)
		.all(...(params as (string | number)[]))
		.map((r) => r.title);
}

describe('listQuery', () => {
	it('lists everything, by title, with no filters', () => {
		expect(titles('')).toEqual(['Bigos', 'Omelette', 'Pickles 50%', 'Quiche', 'Salad']);
		expect(titles('', 2, 2)).toEqual([]);
	});

	it('"prep max 15" works alone and with "no oven"', () => {
		expect(titles('prep=15')).toEqual(['Omelette', 'Quiche', 'Salad']);
		expect(titles('prep=15&not=oven')).toEqual(['Omelette', 'Salad']);
	});

	it('total time counts prep + cook and skips recipes with no times', () => {
		expect(titles('total=15')).toEqual(['Omelette', 'Salad']);
		expect(titles('total=60')).toEqual(['Omelette', 'Quiche', 'Salad']);
	});

	it('"not made for 30 days" includes dishes never made', () => {
		expect(titles('idle=30')).toEqual(['Omelette', 'Pickles 50%', 'Quiche']);
	});

	it('needs every tag, excludes every "not"', () => {
		expect(titles('tag=easy')).toEqual(['Omelette', 'Salad']);
		expect(titles('tag=easy&tag=stove')).toEqual(['Omelette']);
		expect(titles('not=stove&not=oven')).toEqual(['Pickles 50%', 'Salad']);
	});

	it('min stars uses only my own ratings', () => {
		expect(titles('stars=4')).toEqual(['Quiche', 'Salad']);
	});

	it("everyone's stars are the household's average, without strangers", () => {
		expect(titles('stars=4&rated=average')).toEqual(['Omelette', 'Quiche']);
		expect(titles('stars=3&rated=average', 3)).toEqual(['Bigos', 'Omelette', 'Quiche', 'Salad']);
		expect(titles('stars=1', 3)).toEqual(['Omelette', 'Salad']);
	});

	it('"nobody below" drops what anyone gave fewer stars; "all" also what someone has not rated', () => {
		// Salad 5 and 2, Quiche only my 4, Omelette only family's 5, Bigos only my 3.
		expect(titles('stars=4&rated=nobody')).toEqual(['Omelette', 'Pickles 50%', 'Quiche']);
		expect(titles('stars=2&rated=nobody&all=1')).toEqual(['Salad']);
		expect(titles('stars=3&rated=nobody&all=1')).toEqual([]);
		// "all" does nothing without a number of stars, or with another kind of stars.
		expect(titles('rated=nobody&all=1')).toHaveLength(5);
		expect(titles('stars=4&rated=average&all=1')).toEqual(['Omelette', 'Quiche']);
	});

	it('searches words, treating % and _ as plain text', () => {
		expect(titles('q=ICH')).toEqual(['Quiche']);
		expect(titles('q=50%')).toEqual(['Pickles 50%']);
		expect(titles('q=5_')).toEqual([]);
		expect(titles('q=bi gos')).toEqual(['Bigos']);
	});

	it('finds the titles with the flag of any of the countries', () => {
		db.prepare(`UPDATE recipes SET title = 'Bigos 🇵🇱' WHERE title = 'Bigos'`).run();
		db.prepare(`UPDATE recipes SET title = 'Quiche 🇫🇷' WHERE title = 'Quiche'`).run();
		expect(titles('flag=pl')).toEqual(['Bigos 🇵🇱']);
		expect(titles('flag=pl&flag=fr')).toEqual(['Bigos 🇵🇱', 'Quiche 🇫🇷']);
		expect(titles('flag=ee')).toEqual([]);
	});

	it('returns stars, last made day and tags', () => {
		const { sql, params } = listQuery(
			{ id: 1, home: 1 },
			readFilters(new URLSearchParams('q=bigos')),
			'et'
		);
		const row = db.prepare(sql).get(...(params as number[]))!;
		expect(row).toMatchObject({ stars: 3, last_cooked: daysAgo(5) });
		expect((JSON.parse(row.tags as string) as string[]).sort()).toEqual([
			'start the day before',
			'stove'
		]);
	});

	it('searches the foods in any language and form, and the kept translations', () => {
		const food = db.prepare('INSERT INTO ingredients (recipe_id, position, food) VALUES (?, ?, ?)');
		const kept = db.prepare('INSERT INTO translations VALUES (?, ?, ?)');
		food.run(4, 1, '90% lean ground beef');
		const ingredients = [{ amount: '', unit: '', food: 'lahja veisehakkliha', note: 'mitte kala' }];
		kept.run(4, 'et', JSON.stringify({ title: 'Jahimehe hautis', description: '', ingredients }));
		// Already in Estonian: nothing was translated.
		kept.run(1, 'et', 'null');
		food.run(1, 1, 'Õunu (hapusid)');
		food.run(1, 2, 'punast sibulat, mett');
		food.run(2, 1, 'rammettu');
		expect(titles('q=hakkliha')).toEqual(['Jahimehe hautis']);
		expect(titles('q=ground beef')).toEqual(['Jahimehe hautis']);
		expect(titles('q=jahimehe hakkliha')).toEqual(['Jahimehe hautis']);
		// Not the notes, nor the names of the JSON's fields.
		expect(titles('q=kala')).toEqual([]);
		expect(titles('q=ingredients')).toEqual([]);
		expect(titles('q=õun')).toEqual(['Salad']);
		expect(titles('q=ÕUNAD')).toEqual(['Salad']);
		expect(titles('q=mesi')).toEqual(['Salad']);
		expect(titles('q=punane sibul')).toEqual(['Salad']);
		expect(titles('q=punane kala')).toEqual([]);
	});
});
