// Recipe pictures: shrinks a photo on the device, then uploads it.
import { api, API_BASE } from './api';
import { t } from './lang.svelte';

/** step: the step's line, from 0, that it shows; null: the recipe's own. */
export type RecipeImage = { id: number; key: string; step: number | null };
const MAX_SIDE = 1600;

export const imageUrl = (i: Pick<RecipeImage, 'key'>) => `${API_BASE}/api/images/${i.key}`;

/** A JPEG of at most 1600 px a side. Drawing it anew also drops where the photo was taken. */
async function toJpeg(file: Blob): Promise<Blob> {
	const unreadable = () => new Error(t('This device cannot open that picture'));
	const photo = await createImageBitmap(file).catch(() => {
		throw unreadable();
	});
	const scale = Math.min(1, MAX_SIDE / Math.max(photo.width, photo.height));
	const canvas = document.createElement('canvas');
	canvas.width = Math.round(photo.width * scale);
	canvas.height = Math.round(photo.height * scale);
	const ctx = canvas.getContext('2d')!;
	ctx.fillStyle = '#fff'; // JPEG has no see-through
	ctx.fillRect(0, 0, canvas.width, canvas.height);
	ctx.drawImage(photo, 0, 0, canvas.width, canvas.height);
	photo.close();
	return new Promise((done, fail) =>
		canvas.toBlob((b) => (b ? done(b) : fail(unreadable())), 'image/jpeg', 0.85)
	);
}

export const uploadImage = async (recipe: number, file: Blob, step: number | null = null) =>
	api<RecipeImage>(`/api/recipes/${recipe}/images${step === null ? '' : `?step=${step}`}`, {
		method: 'POST',
		headers: { 'Content-Type': 'image/jpeg' },
		body: await toJpeg(file)
	});
/** Also deletes the file. */
export const deleteImage = (recipe: number, id: number) =>
	api(`/api/recipes/${recipe}/images/${id}`, { method: 'DELETE' });
