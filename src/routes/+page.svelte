<script lang="ts">
	import { goto } from '$app/navigation';
	import { base } from '$lib/paths';
	import Brand from '$lib/components/Brand.svelte';
	import SiteFooter from '$lib/components/SiteFooter.svelte';
	import { loadFeeds, type FeedCfg } from '$lib/data';

	let feeds = $state<FeedCfg[] | null>(null);
	let error = $state(false);
	const load = () => {
		error = false;
		feeds = null;
		loadFeeds()
			.then((f) => {
				// una sola città: vai dritto
				if (f.length === 1) goto(`${base}/${f[0].id}`, { replaceState: true });
				else feeds = f;
			})
			.catch(() => (error = true));
	};
	load();
</script>

{#if error}
	<div class="page stack">
		<div class="logo"><Brand size={44} /></div>
		<h1 class="display">Capolinea</h1>
		<p class="body">Non riesco a caricare l'elenco delle città. Controlla la connessione.</p>
		<button class="retry" onclick={load}>Riprova</button>
	</div>
{:else if feeds}
	<div class="page stack">
		<div class="logo"><Brand size={44} /></div>
		<h1 class="display">Capolinea</h1>
		<p class="body muted">Il trasporto pubblico italiano, senza fatica. Scegli la città.</p>
		<ul class="list">
			{#each feeds as f (f.id)}
				<li>
					<a href="{base}/{f.id}">
						<div class="grow">
							<div class="title-m">{f.name}</div>
							<div class="muted body">{f.operatorFull}</div>
						</div>
					</a>
				</li>
			{/each}
		</ul>
		<div class="why">
			<p class="body">Orari ufficiali del trasporto pubblico, presentati come dovrebbero essere:
				linee, fermate e partenze chiare al primo sguardo, con avvisi e scioperi presi
				direttamente dalla sorgente dell'azienda.</p>
			<p class="body muted">Senza app da installare, senza account, senza pubblicità, senza tracciamento.
				Codice open source. Gli orari sono quelli programmati del feed GTFS pubblico:
				niente ritardi in tempo reale.</p>
		</div>
		<SiteFooter />
	</div>
{:else}
	<div class="page stack">
		<p class="muted body">Caricamento…</p>
	</div>
{/if}

<style>
	.page {
		padding-bottom: 24px;
	}
	.why {
		margin-top: 8px;
		display: flex;
		flex-direction: column;
		gap: 8px;
	}
	.retry {
		align-self: flex-start;
		padding: 10px 24px;
		border: none;
		border-radius: 999px;
		background: var(--primary);
		color: var(--on-primary);
		font: inherit;
		font-weight: 700;
		cursor: pointer;
	}
</style>
