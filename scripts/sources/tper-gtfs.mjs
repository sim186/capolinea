const PORTAL = 'https://solweb.tper.it/web/tools/open-data/open-data.aspx';
const DATASET = 'gommagtfsbo';

export function bolognaGtfsUrl(html) {
	const versions = [];
	for (const [, href] of html.matchAll(/\bhref\s*=\s*["']([^"']*open-data-detail\.aspx\?[^"']+)["']/gi)) {
		const params = new URL(href.replace(/&amp;/gi, '&'), PORTAL).searchParams;
		const version = params.get('version');
		if (params.get('filename') === DATASET && /^\d{8}$/.test(version ?? '')) versions.push(version);
	}
	const version = versions.sort().at(-1);
	if (!version) throw new Error(`GTFS Bologna: ${DATASET} non trovato in ${PORTAL}`);
	const download = new URL('open-data-download.aspx', PORTAL);
	download.search = new URLSearchParams({ source: download.hostname, filename: DATASET, version, format: 'zip' });
	return download.href;
}

export async function latestBolognaGtfs() {
	const response = await fetch(PORTAL, { signal: AbortSignal.timeout(30_000) });
	if (!response.ok) throw new Error(`GTFS ${PORTAL}: HTTP ${response.status}`);
	return bolognaGtfsUrl(await response.text());
}
