<script lang="ts">
	import Icon from './Icon.svelte';
	import { analyticsConfigured, analyticsConsent, setAnalyticsConsent } from '$lib/analytics';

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
	{#if analyticsConfigured}
		<details class="analytics">
			<summary>Privacy e statistiche</summary>
			<p>Le statistiche sono facoltative e disattivate all’inizio. Se le attivi, PostHog (UE) riceve la fonte della visita, la città scelta e lo stato delle partenze visualizzate. Un codice casuale collega gli eventi della stessa visita. Non inviamo ricerche, fermate, percorsi o posizione GPS.</p>
			<p>Il browser salva solo la tua scelta per le statistiche. Puoi disattivarle qui in qualsiasi momento. <a href="https://posthog.com/privacy">Privacy di PostHog</a>.</p>
			<button type="button" aria-pressed={$analyticsConsent} onclick={() => setAnalyticsConsent(!$analyticsConsent)}>
				Consenti statistiche facoltative
			</button>
			<span role="status">{$analyticsConsent ? 'Attive' : 'Disattivate'}</span>
		</details>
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
	.analytics {
		flex: 0 1 480px;
		text-align: center;
	}
	.analytics summary {
		width: fit-content;
		margin-inline: auto;
		padding: 4px 8px;
		cursor: pointer;
	}
	.analytics[open] {
		padding: 8px 12px;
		border: 1px solid var(--outline-variant);
		border-radius: 12px;
		background: var(--surface-container-low);
	}
	.analytics p {
		margin-block: 6px;
		text-align: left;
	}
	.analytics a { text-decoration: underline; }
	.analytics button {
		min-height: 44px;
		margin: 2px 4px;
		padding-inline: 12px;
		border: 1px solid var(--outline-variant);
		border-radius: 999px;
		background: var(--surface);
		color: var(--on-surface);
		font: inherit;
		cursor: pointer;
	}
	.analytics button[aria-pressed='true'] {
		background: var(--primary);
		color: var(--on-primary);
	}
	.sep {
		opacity: 0.6;
	}
</style>
