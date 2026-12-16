// A recipe's pictures, its own and its steps': uploaded ones and ones from the web.
import { deleteImage, imageUrl, uploadImage, type RecipeImage } from './images';
import type { PictureLink, Recipe } from './recipes';

/** One step's pictures in the form, beyond the saved uploads. link: the first from the web. */
export type Pics = { added: File[]; link: string; more: string[] };
export const blank = (): Pics => ({ added: [], link: '', more: [] });

/** The addresses of a step's pictures, or the recipe's own (step null): uploaded ones first. */
export const picturesOf = (
	r: Pick<Recipe, 'images' | 'pictures' | 'image_url'>,
	step: number | null
) => [
	...r.images.filter((i) => i.step === step).map(imageUrl),
	...(step === null && r.image_url ? [r.image_url] : []),
	...r.pictures.filter((p) => p.step === step).map((p) => p.url)
];

/** Each step's pictures from the web, as the form holds them. */
export function stepPicsOf(pictures: PictureLink[]): Pics[] {
	const out: Pics[] = [];
	for (const { url, step } of pictures) {
		if (step === null) continue;
		while (out.length <= step) out.push(blank());
		if (out[step].link) out[step].more.push(url);
		else out[step].link = url;
	}
	return out;
}

const clean = (urls: string[]) => urls.map((u) => u.trim()).filter(Boolean);

/** What the form sends. own: the recipe's own links. count: how many steps there are now; the
 *  pictures of steps that are gone go too. */
export function linksOf(own: string[], steps: Pics[], count: number) {
	const [image_url = null, ...rest] = clean(own);
	const pictures: PictureLink[] = [
		...rest.map((url) => ({ url, step: null })),
		...steps
			.slice(0, count)
			.flatMap((s, n) => clean([s.link, ...s.more]).map((url) => ({ url, step: n })))
	];
	return { image_url, pictures };
}

/** One by one, each struck off when done: a second try goes on where this one stopped. */
async function uploadAll(recipe: number, files: File[], step: number | null = null) {
	while (files.length) {
		await uploadImage(recipe, files[0], step);
		files.shift();
	}
}

/** After the recipe is saved: deletes the pictures taken off and those of steps that are gone,
 *  then uploads the new ones. saved: the uploads it had. count: how many steps there are now. */
export async function savePictures(
	recipe: number,
	saved: RecipeImage[],
	own: { added: File[]; removed: number[] },
	steps: Pics[],
	count: number
) {
	for (const i of saved)
		if (i.step !== null && i.step >= count && !own.removed.includes(i.id)) own.removed.push(i.id);
	while (own.removed.length) {
		await deleteImage(recipe, own.removed[0]);
		own.removed.shift();
	}
	await uploadAll(recipe, own.added);
	for (const [n, p] of steps.slice(0, count).entries()) await uploadAll(recipe, p.added, n);
}
