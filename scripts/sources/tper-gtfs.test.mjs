import { equal, throws } from 'node:assert/strict';
import { test } from 'node:test';
import { bolognaGtfsUrl } from './tper-gtfs.mjs';

test('builds the download URL for the newest Bologna bus schedule', () => {
	const html = `
		<a href="open-data-detail.aspx?source=&amp;filename=gommagtfsbo&amp;version=20261123">Dettagli</a>
		<a href="open-data-detail.aspx?source=&amp;filename=gommagtfsbo&amp;version=20261101">Dettagli</a>
		<a href="open-data-detail.aspx?source=&amp;filename=gommagtfsfe&amp;version=20261201">Dettagli</a>`;
	equal(bolognaGtfsUrl(html), 'https://solweb.tper.it/web/tools/open-data/open-data-download.aspx?source=solweb.tper.it&filename=gommagtfsbo&version=20261123&format=zip');
});

test('reports a missing Bologna dataset instead of downloading another city', () => {
	throws(() => bolognaGtfsUrl('<a href="open-data-detail.aspx?filename=gommagtfsfe&version=20261101">Dettagli</a>'), /gommagtfsbo non trovato/);
});
