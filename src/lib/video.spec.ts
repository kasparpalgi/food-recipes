import { expect, it } from 'vitest';
import { playerOf, youtubeId } from './video';

it('finds the video in every kind of YouTube link', () => {
	for (const link of [
		'https://www.youtube.com/watch?v=dQw4w9WgXcQ',
		'https://m.youtube.com/watch?v=dQw4w9WgXcQ&t=42s',
		'https://youtu.be/dQw4w9WgXcQ?si=abc',
		'https://youtube.com/shorts/dQw4w9WgXcQ',
		'https://www.youtube.com/embed/dQw4w9WgXcQ',
		'https://www.youtube.com/live/dQw4w9WgXcQ'
	])
		expect(youtubeId(link), link).toBe('dQw4w9WgXcQ');
	expect(playerOf('dQw4w9WgXcQ')).toBe('https://www.youtube-nocookie.com/embed/dQw4w9WgXcQ');
});

it('finds none in other links', () => {
	for (const link of [
		'https://www.valio.ee/retseptid/kukeseenekaste',
		'https://www.youtube.com/@somechef',
		'https://notyoutube.com/watch?v=dQw4w9WgXcQ',
		'https://youtu.be/short',
		'not a link'
	])
		expect(youtubeId(link), link).toBeNull();
});
