<!-- Khachapuri: the Georgian cheese bread with an egg and butter in it. -->
<svelte:options namespace="svg" />

<g transform="rotate(-20 120 92)">
	<path
		fill="var(--c-crust)"
		d="M20 88C30 80 42 84 54 70C80 40 160 40 186 70C198 84 210 80 220 88C214 98 206 100 198 106C186 116 180 118 170 126C142 146 98 146 70 126C60 118 54 116 42 106C34 100 26 98 20 88Z"
	/>
	<path
		fill="none"
		stroke="#dc9450"
		stroke-width="6"
		stroke-linecap="round"
		d="M64 70C86 50 154 50 176 70M30 88L46 92M210 88L194 92"
	/>
	<path
		fill="var(--c-egg)"
		d="M56 92C64 78 78 80 88 72C98 64 112 70 124 66C140 62 152 72 160 76C172 80 180 84 184 92C176 108 160 104 152 114C140 124 126 116 114 120C100 124 90 114 82 110C70 106 60 104 56 92Z"
	/>
	<path
		class="shine"
		d="M72 90C80 80 92 80 100 74C108 70 116 74 122 72C110 80 94 84 88 96C80 98 74 96 72 90Z"
	/>
	<g class="wakes" style="--x: -5px; --grow: 0.1; transform-origin: 100px 96px">
		<path
			fill="var(--c-paper)"
			d="M78 96C76 84 92 78 104 82C116 80 126 88 122 98C120 108 108 108 100 110C90 112 80 106 78 96Z"
		/>
		<circle cx="101" cy="95" r="10.5" fill="#f39a1e" />
	</g>
	<g class="wakes" style="--x: 7px; --turn: 16deg; transform-origin: 148px 92px">
		<rect
			x="136"
			y="82"
			width="25"
			height="18"
			rx="3.5"
			transform="rotate(14 148 91)"
			fill="#fff0ae"
		/>
		<rect
			x="135"
			y="96"
			width="25"
			height="5"
			rx="2"
			transform="rotate(14 148 91)"
			fill="#e7a722"
		/>
	</g>
	<path class="dill" d="M72 100l6 4M122 112l8 1M128 74l7 2M168 88l5 5M96 74l-6 2" />
</g>
