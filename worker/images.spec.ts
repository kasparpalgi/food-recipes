// Uploading and deleting recipe pictures, with a local R2.
import { afterAll, beforeAll, expect, it } from 'vitest';
import { startApi, type Api } from './test-api';

let api: Api;
let mine: string, theirs: string, id: number;
const JPEG = new Uint8Array([0xff, 0xd8, 0xff, 0xe0, 1, 2, 3]);

type Image = { id: number; key: string };
const add = async (recipe = id) =>
	(await (await api.upload(`/api/recipes/${recipe}/images`, mine, JPEG)).json()) as Image;
const stored = async () => (await api.images.list()).objects.map((o) => o.key);
const newRecipe = async () =>
	(await api.call('/api/recipes', mine, 'POST', { title: 'Supp' })).body!.id as number;

beforeAll(async () => {
	api = await startApi();
	mine = await api.signUp('me@example.com');
	theirs = await api.signUp('other@example.com');
	id = await newRecipe();
}, 60_000);
afterAll(() => api.close());

it('uploads a picture, shows it, and deletes it from R2 when removed', async () => {
	const image = await add();
	expect((await api.call(`/api/recipes/${id}`, mine)).body).toMatchObject({ images: [image] });
	const listed = (await api.call('/api/recipes', mine)).body as unknown as { image_key: string }[];
	expect(listed[0].image_key).toBe(image.key);
	const file = await api.download(`/api/images/${image.key}`);
	expect(file.headers.get('Content-Type')).toBe('image/jpeg');
	expect(new Uint8Array(await file.arrayBuffer())).toEqual(JPEG);

	const gone = await api.call(`/api/recipes/${id}/images/${image.id}`, mine, 'DELETE');
	expect(gone.status).toBe(204);
	expect(await stored()).toEqual([]);
	expect((await api.download(`/api/images/${image.key}`)).status).toBe(404);
	expect((await api.call(`/api/recipes/${id}`, mine)).body).toMatchObject({ images: [] });
});

it("deletes a recipe's pictures from R2 with the recipe, and no others", async () => {
	const other = await newRecipe();
	const kept = await add();
	await add(other);
	await add(other);
	expect(await stored()).toHaveLength(3);
	expect((await api.call(`/api/recipes/${other}`, mine, 'DELETE')).status).toBe(204);
	expect(await stored()).toEqual([kept.key]);
});

it("keeps strangers out of my recipe's pictures", async () => {
	const [key] = await stored();
	const path = `/api/recipes/${id}/images`;
	const { images } = (await api.call(`/api/recipes/${id}`, mine)).body as { images: Image[] };
	expect((await api.upload(path, theirs, JPEG)).status).toBe(404);
	expect((await api.upload(path, null, JPEG)).status).toBe(401);
	expect((await api.call(`${path}/${images[0].id}`, theirs, 'DELETE')).status).toBe(404);
	// My own other recipe does not reach it either.
	await api.call(`/api/recipes/${await newRecipe()}/images/${images[0].id}`, mine, 'DELETE');
	expect((await api.call(`/api/recipes/${id}`, theirs, 'DELETE')).status).toBe(404);
	expect(await stored()).toEqual([key]);
});

it('takes only JPEGs, not too big and not too many', async () => {
	const path = `/api/recipes/${id}/images`;
	const html = new TextEncoder().encode('<script>alert(1)</script>');
	expect((await api.upload(path, mine, html)).status).toBe(400);
	const big = new Uint8Array(5_000_001);
	big.set(JPEG);
	expect((await api.upload(path, mine, big)).status).toBe(413);
	for (let n = 1; n < 10; n++) expect((await api.upload(path, mine, JPEG)).status).toBe(201);
	expect((await api.upload(path, mine, JPEG)).status).toBe(409);
	expect(await stored()).toHaveLength(10);
});
