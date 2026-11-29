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
		{:else if city === 'milano'}
			<!-- Duomo di Milano -->
			<path d="M5 31h38M8 31V21l4-3 4 3v10m0-10v-4l4-4 4 3 4-3 4 4v4m0 10V21l4-3 4 3v10M12 18v-5m8 0V8m4 8V6m4 7V8m8 10v-5M12 31v-5m24 5v-5m-16 5v-5l4-4 4 4v5" />
		{:else if city === 'firenze'}
			<!-- Cupola di Brunelleschi e campanile -->
			<path d="M5 31h38M7 31v-9h25v9M8 22c1-6 5-10 11-14 6 4 10 8 11 14M14 22c0-6 2-10 5-14 3 4 5 8 5 14m-5-14V4m-5 27v-4m10 4v-4m12 4V11h6v20m-6-14h6m-6 6h6" />
		{:else if city === 'bologna'}
			<!-- Le Due Torri, Asinelli e Garisenda -->
			<path d="M5 31h38M11 31l-2-13h9l2 13M8 18v-3h11v3M25 31V9h9v22M24 9V5h11v4M28 5V3m3 2V3m-1.5 11v3m0 4v3m-15 0 .5 3" />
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
	[data-city='milano'] { color: #465774; }
	[data-city='firenze'] { color: #266556; }
	[data-city='bologna'] { color: #9a423d; }
	@media (prefers-color-scheme: dark) {
		[data-city='napoli'] { color: #8cc9dc; }
		[data-city='roma'] { color: #edaf98; }
		[data-city='torino'] { color: #c3baf2; }
		[data-city='milano'] { color: #b5c7e9; }
		[data-city='firenze'] { color: #96d5bd; }
		[data-city='bologna'] { color: #efa7a1; }
	}
</style>
