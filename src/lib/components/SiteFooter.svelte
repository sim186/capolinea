<script lang="ts">
	import Icon from './Icon.svelte';

	const REPO = 'https://github.com/sim186/capolinea';
	const KOFI = 'https://ko-fi.com/seamoce';
</script>

<footer class="site-footer">
	<a href={REPO} target="_blank" rel="noopener noreferrer" aria-label="Codice sorgente su GitHub">
		<Icon name="github" size={16} />
		<span>GitHub</span>
	</a>
	<span class="sep" aria-hidden="true">·</span>
	<a href={KOFI} target="_blank" rel="noopener noreferrer" aria-label="Offrimi un caffè su Ko-fi">
		<Icon name="kofi" size={16} />
		<span>Ko-fi</span>
	</a>
	<span class="sep" aria-hidden="true">·</span>
	<a href="{REPO}/issues/new" target="_blank" rel="noopener noreferrer">Segnala un problema</a>
</footer>

<style>
	.site-footer {
		display: flex;
		align-items: center;
		justify-content: center;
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
	.site-footer a:hover,
	.site-footer a:focus-visible {
		color: var(--primary);
	}
	.sep {
		opacity: 0.6;
	}
</style>
