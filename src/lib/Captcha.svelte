<!-- Cloudflare Turnstile: "I am not a robot" before making an account. Loads its script once,
     and hands back an answer (one use, 5 minutes) or '' when it runs out. -->
<script lang="ts">
	import { lang } from './lang.svelte';

	type Turnstile = {
		render: (el: HTMLElement, o: Record<string, unknown>) => string;
		remove: (id: string) => void;
	};
	let { sitekey, answer = $bindable('') }: { sitekey: string; answer?: string } = $props();

	let script: Promise<Turnstile> | undefined;
	function load() {
		script ??= new Promise((ready, fail) => {
			const s = document.createElement('script');
			s.src = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit';
			s.onload = () => ready((window as unknown as { turnstile: Turnstile }).turnstile);
			s.onerror = fail;
			document.head.append(s);
		});
		return script;
	}

	function widget(el: HTMLElement) {
		let id: string | undefined;
		let gone = false;
		void load().then((ts) => {
			if (gone) return;
			id = ts.render(el, {
				sitekey,
				language: lang.now,
				callback: (a: string) => (answer = a),
				'expired-callback': () => (answer = ''),
				'error-callback': () => void (answer = '')
			});
		});
		return () => {
			gone = true;
			answer = '';
			if (id) void load().then((ts) => ts.remove(id!));
		};
	}
</script>

<div class="min-h-[65px]" {@attach widget}></div>
