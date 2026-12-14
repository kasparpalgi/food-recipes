// The shops a home can choose from, in the order they are shown. Shared by the app and the Worker.
export const SHOPS = {
	ee: ['Lidl', 'Maxima', 'Grossi', 'A1000', 'Rimi', 'Coop', 'Selver', 'Turuhoone'],
	es: ['Dino', 'Mercadona', 'Fruteria', 'SPAR']
};
export type ShopSet = keyof typeof SHOPS;
export const isShopSet = (v: unknown): v is ShopSet =>
	typeof v === 'string' && Object.hasOwn(SHOPS, v);
