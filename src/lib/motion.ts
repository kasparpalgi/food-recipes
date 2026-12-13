// How things come, go and make room. Svelte animates these from script, where the reduced-motion
// rule in motion.css does not reach: for those who ask for less motion they only fade here.
import { flip } from 'svelte/animate';
import { cubicOut } from 'svelte/easing';
import { prefersReducedMotion } from 'svelte/motion';
import {
	crossfade,
	fade,
	fly,
	scale,
	slide,
	type ScaleParams,
	type SlideParams
} from 'svelte/transition';

type Way = { direction?: 'in' | 'out' | 'both' };
const still = (node: Element) => prefersReducedMotion.current && fade(node, { duration: 120 });

/** Scales in, and out a little faster. */
export const pop = (node: Element, params: ScaleParams = {}, { direction }: Way = {}) =>
	still(node) ||
	scale(node, {
		start: 0.88,
		duration: direction === 'out' ? 160 : 260,
		easing: cubicOut,
		...params
	});

/** Opens and closes a part of the page. */
export const unfold = (node: Element, params: SlideParams = {}) =>
	still(node) || slide(node, { duration: 240, easing: cubicOut, ...params });

/** What leaves one list for another flies over there. Both need the same `key`. */
export const [leave, arrive] = crossfade({
	duration: () => (prefersReducedMotion.current ? 0 : 320),
	easing: cubicOut,
	fallback: (node, _, coming) => pop(node, {}, { direction: coming ? 'in' : 'out' })
});

/** A number that changed rolls up into place. */
export const roll = (node: Element, _?: unknown, { direction }: Way = {}) =>
	still(node) ||
	fly(node, { y: direction === 'out' ? '-0.6em' : '0.6em', duration: 240, easing: cubicOut });

/** Pressed on like a rubber stamp: from above and fast. */
export const stamp = (node: Element) =>
	still(node) || scale(node, { start: 1.7, duration: 220, easing: (t) => t * t * t });

/** animate: the rest of a list makes room. */
export const shift = (node: Element, rects: { from: DOMRect; to: DOMRect }) =>
	flip(node, rects, { duration: prefersReducedMotion.current ? 0 : 320, easing: cubicOut });

/** Wait before the n-th of a list that appears all at once. */
export const inTurn = (n: number) => Math.min(n * 30, 300);
