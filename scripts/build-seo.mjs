// Generate crawlable entry points for the client-side app after the SvelteKit build.
import { readFile, writeFile, mkdir } from 'node:fs/promises';
import { join } from 'node:path';

const base = (process.env.BASE_PATH ?? '').replace(/\/$/, '');
const site = (process.env.SITE_URL ?? `https://capolinea.sim1.org${base}`).replace(/\/$/, '');
const siteUrl = new URL(site);
if (!['https:', 'http:'].includes(siteUrl.protocol) || siteUrl.search || siteUrl.hash || siteUrl.pathname.replace(/\/$/, '') !== base) {
 throw new Error('SITE_URL must be an absolute HTTP(S) URL whose path matches BASE_PATH');
}
const json = async (path) => JSON.parse(await readFile(path, 'utf8'));
const feeds = await json('static/data/feeds.json');
const template = await readFile('build/404.html', 'utf8');
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const pathPart = (s) => encodeURIComponent(String(s));
const href = (path) => `${base}${path ? path + '/' : '/'}`;
const link = (path, text) => `<a href="${esc(href(path))}">${esc(text)}</a>`;
const pages = [];
async function page(path, title, description, content) {
 const url = `${site}${path ? path + '/' : '/'}`;
 const tags = `<title>${esc(title)}</title>\n<meta name="description" content="${esc(description)}">\n<link rel="canonical" href="${esc(url)}">\n<meta property="og:type" content="website">\n<meta property="og:site_name" content="Capolinea">\n<meta property="og:locale" content="it_IT">\n<meta property="og:title" content="${esc(title)}">\n<meta property="og:description" content="${esc(description)}">\n<meta property="og:url" content="${esc(url)}">\n<meta property="og:image" content="${esc(site + '/og-image.png')}">\n<meta property="og:image:width" content="1200">\n<meta property="og:image:height" content="630">\n<meta property="og:image:alt" content="Capolinea: il trasporto pubblico, senza fatica">\n<meta name="twitter:card" content="summary_large_image">`;
 const markup = `<div id="seo-content"><main>${content}<p>Orari programmati dai feed GTFS pubblici, non in tempo reale. Progetto indipendente, non ufficiale.</p></main></div><script>document.getElementById('seo-content').remove()</script>`;
 const html = template.replace('<!-- SEO_META -->', tags).replace('<!-- SEO_CONTENT -->', markup);
 const dir = join('build', ...path.split('/').filter(Boolean).map(decodeURIComponent));
 await mkdir(dir, { recursive: true });
 await writeFile(join(dir, 'index.html'), html);
 pages.push(url);
}
const homeDescription = 'Linee, fermate e partenze programmate del trasporto pubblico italiano. Consulta orari e avvisi per la tua città.';
await page('', 'Capolinea · Trasporto pubblico italiano', homeDescription, `<h1>Capolinea: trasporto pubblico italiano</h1><p>${homeDescription}</p><ul>${feeds.map((f) => `<li>${link('/' + pathPart(f.id), f.name + ' · ' + f.operatorFull)}</li>`).join('')}</ul>`);
for (const feed of feeds) {
 const cityPath = '/' + pathPart(feed.id);
 const routes = await json(`static/data/${feed.id}/routes.json`);
 const stops = new Map((await json(`static/data/${feed.id}/stops.json`)).map((s) => [s[0], s[1]]));
 const description = `Linee, fermate e partenze programmate a ${feed.name}: consulta i dati ${feed.operatorFull} su Capolinea.`;
 await page(cityPath, `Trasporto pubblico ${feed.name}: linee e fermate | Capolinea`, description, `<h1>Trasporto pubblico a ${esc(feed.name)}</h1><p>${esc(description)}</p><p>${link(cityPath + '/linee', 'Tutte le linee di ' + feed.name)}</p><p>${link('', 'Tutte le città')}</p>`);
 const list = routes.map((r) => `<li>${link(cityPath + '/linea/' + pathPart(r.id), `${r.name}${r.to ? ' · ' + r.to : ''}`)}</li>`).join('');
 await page(cityPath + '/linee', `Linee ${feed.name}: ${feed.operator} | Capolinea`, `Elenco delle linee ${feed.operator} a ${feed.name}, con fermate e percorsi.`, `<h1>Linee ${esc(feed.name)} · ${esc(feed.operator)}</h1><p>${link(cityPath, 'Trasporto pubblico a ' + feed.name)}</p><ul>${list}</ul>`);
 for (const r of routes) {
  const detailPath = cityPath + '/linea/' + pathPart(r.id);
  const label = `Linea ${r.name} ${feed.name}`;
  const desc = `${label}${r.to ? ', direzione ' + r.to : ''}: fermate e orari programmati ${feed.operator}.`;
  const detail = await json(`static/data/${feed.id}/route/${r.id}.json`);
  const directions = detail.dirs.map((d) => `<section><h2>Direzione ${esc(d.headsign)}</h2><ol>${d.stops.filter((id) => stops.has(id)).map((id) => `<li>${esc(stops.get(id))}</li>`).join('')}</ol></section>`).join('');
  await page(detailPath, `${label}: fermate e orari | Capolinea`, desc, `<h1>${esc(label)}</h1><p>${esc(desc)}</p>${directions}<p>${link(cityPath + '/linee', 'Tutte le linee di ' + feed.name)}</p>`);
 }
}
await writeFile('build/sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${pages.map((url) => `  <url><loc>${esc(url)}</loc></url>`).join('\n')}\n</urlset>\n`);
await writeFile('build/robots.txt', `User-agent: *\nAllow: /\nSitemap: ${site}/sitemap.xml\n`);
console.log(`SEO: generated ${pages.length} indexable pages and sitemap at ${site}`);
