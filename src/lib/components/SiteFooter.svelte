<script lang="ts">
	import Icon from './Icon.svelte';

	let { attribution, attributionUrl, dataLicense }: { attribution?: string; attributionUrl?: string; dataLicense?: string } = $props();

	const REPO = 'https://github.com/sim186/capolinea';
</script>

<footer class="site-footer">
	<a href={REPO} target="_blank" rel="noopener noreferrer" aria-label="Codice sorgente su GitHub">
		<Icon name="github" size={16} />
		<span>GitHub</span>
	</a>
	<span class="sep" aria-hidden="true">·</span>
	<a href="{REPO}/issues/new" target="_blank" rel="noopener noreferrer">Segnala un problema</a>
	{#if attribution && attributionUrl}
		<div class="credits">
			<a href={attributionUrl}>{attribution}</a>
			{#if dataLicense}<a href={dataLicense}>Licenza dei dati</a>{/if}
		</div>
	{/if}
</footer>

<style>
	.site-footer {
		display: flex;
		align-items: center;
		justify-content: center;
		flex-wrap: wrap;
		gap: 8px;
		padding: 8px 16px;
		font-size: 0.75rem;
		color: var(--on-surface-variant);
	}
	.site-footer a {
		display: inline-flex;
		align-items: center;
		gap: 6px;
		color: var(--on-surface-variant);
		text-decoration: none;
	}
	.credits {
		flex: 0 0 100%;
		display: flex;
		flex-wrap: wrap;
		justify-content: center;
		gap: 4px 12px;
	}
	.credits a {
		text-decoration: underline;
	}
	.site-footer a:hover,
	.site-footer a:focus-visible {
		color: var(--primary);
	}
	.sep {
		opacity: 0.6;
	}
</style>
