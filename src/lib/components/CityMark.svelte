<script lang="ts">
	let { city, compact = false }: { city: string; compact?: boolean } = $props();
</script>

<span class="mark" class:compact data-city={city} aria-hidden="true">
	<svg width="44" height="34" viewBox="0 0 48 36" fill="none" stroke="currentColor" stroke-width={compact ? 1.8 : 1.45} stroke-linecap="round" stroke-linejoin="round" focusable="false">
		{#if city === 'napoli'}
			<!-- Vesuvio e il golfo -->
			<path d="M4 25c6-.8 9-4.3 12-7.5l5.5-6.5c1.5-1.8 3-1.5 5.1.1l2.9 2.3 3.6-.5c1.4-.2 2.1.3 3 1.8 2.8 4.8 5 7.7 8 10.3H4Z" />
			<path d="M5 30c3 .9 5-1 8-1s5 1.9 8 1 5-1 8 0 5-1 8-1 4 .9 6 1" opacity=".65" />
			<circle cx="12" cy="10" r="2.5" opacity=".65" />
		{:else if city === 'roma'}
			<!-- Colosseo: tre ordini di archi e il profilo incompleto -->
			<path d="M5 30V15l6-4 9-3 9-1v5l6 1v5l8 2v10H5Zm0-10 7-3 9-2 8-1 6 1m-30 9 7-2 9-2 8-1 6 .5 8 2.5" />
			<path d="M10 30v-3a1.5 1.5 0 0 1 3 0v3m4 0v-4a1.5 1.5 0 0 1 3 0v4m4 0v-5a1.5 1.5 0 0 1 3 0v5m4 0v-4a1.5 1.5 0 0 1 3 0v4m4 0v-3a1.5 1.5 0 0 1 3 0v3M10 22v-1m7-.5v-1.6m7 .5v-1.7m7 1v-1.6M16 15v-1.1m7-.7v-1.4" />
		{:else if city === 'torino'}
			<!-- Mole Antonelliana -->
			<path d="M5 31h38M13 31v-5h22v5m-20-5c3.7-2.7 5.5-5.9 6.5-10h5c1 4.1 2.8 7.3 6.5 10M21.5 16v-3h5v3M22.5 13l1.5-8 1.5 8M24 5V3m-6 28v-2m6 2v-2m6 2v-2" />
		{:else}
			<path d="M7 29h34M10 29V17h8v12m0 0V9h12v20m0 0V14h8v15M22 14h4m-4 5h4m-4 5h4" />
		{/if}
	</svg>
</span>

<style>
	.mark {
		flex: 0 0 56px;
		display: grid;
		place-items: center;
		height: 46px;
		border-radius: 10px;
		color: var(--primary);
		background: color-mix(in srgb, currentColor 9%, var(--surface));
	}
	.compact {
		flex-basis: 36px;
		height: 30px;
		border-radius: 7px;
	}
	.compact svg {
		width: 30px;
		height: 23px;
	}
	[data-city='napoli'] { color: #256b82; }
	[data-city='roma'] { color: #8a4936; }
	[data-city='torino'] { color: #565484; }
	@media (prefers-color-scheme: dark) {
		[data-city='napoli'] { color: #8cc9dc; }
		[data-city='roma'] { color: #edaf98; }
		[data-city='torino'] { color: #c3baf2; }
	}
</style>
