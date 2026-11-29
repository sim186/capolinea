// Converte i feed GTFS degli operatori in JSON statici per il sito.
// Uso: node scripts/build-data.mjs [feed-id] [percorso/al/gtfs.zip | cartella-estratta]
// Senza argomenti costruisce tutti i feed in feeds/feeds.json scaricando il GTFS.
import { existsSync, mkdirSync, readFileSync, writeFileSync, rmSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { buildCalendar } from './gtfs-calendar.mjs';
import { openGtfs } from './gtfs-files.mjs';
import { mainPatterns } from './gtfs-patterns.mjs';
import { latestBolognaGtfs } from './sources/tper-gtfs.mjs';

const DATA = fileURLToPath(new URL('../static/data/', import.meta.url));
const feeds = JSON.parse(readFileSync(new URL('../feeds/feeds.json', import.meta.url), 'utf8'));

const secs = (t = '') => { const [h, m, s] = t.split(':').map(Number); return h * 3600 + m * 60 + s; };
const r5 = (n) => Math.round(n * 1e5) / 1e5;

const MODE = { 0: 'tram', 1: 'metro', 3: 'bus', 7: 'funicolare', 11: 'filobus' };

// ---------- Douglas-Peucker per le shape ----------
function simplify(pts, eps) {
	if (pts.length < 3) return pts;
	const keep = new Uint8Array(pts.length);
	keep[0] = keep[pts.length - 1] = 1;
	const stack = [[0, pts.length - 1]];
	while (stack.length) {
		const [a, b] = stack.pop();
		let max = 0, idx = -1;
		const [ax, ay] = pts[a], [bx, by] = pts[b];
		const dx = bx - ax, dy = by - ay, len2 = dx * dx + dy * dy || 1e-12;
		for (let i = a + 1; i < b; i++) {
			const t = Math.max(0, Math.min(1, ((pts[i][0] - ax) * dx + (pts[i][1] - ay) * dy) / len2));
			const d = Math.hypot(pts[i][0] - (ax + t * dx), pts[i][1] - (ay + t * dy));
			if (d > max) { max = d; idx = i; }
		}
		if (max > eps && idx > 0) { keep[idx] = 1; stack.push([a, idx], [idx, b]); }
	}
	return pts.filter((_, i) => keep[i]);
}

async function build(feed, srcOverride) {
	const source = !srcOverride && feed.gtfsSource === 'tper-bologna' ? await latestBolognaGtfs() : feed.gtfs;
	const files = await openGtfs(srcOverride, source);
	try {
		await convert(feed, files, source);
	} finally {
		files.close();
	}
}

async function convert(feed, { read, scan }, source) {
	const OUT = `${DATA}${feed.id}/`;
	const routesRaw = await read('routes.txt', (r) => !feed.agencyIds || feed.agencyIds.includes(r.agency_id));
	const routeIds = new Set(routesRaw.map((r) => r.route_id));
	const stopsRaw = await read('stops.txt');
	const tripsRaw = await read('trips.txt', (t) => routeIds.has(t.route_id));
	const tripIds = new Set(tripsRaw.map((t) => t.trip_id));
	const agencies = Object.fromEntries((await read('agency.txt')).map((a) => [a.agency_id, a.agency_name]));

	// servizi: date -> intervalli di numeri-giorno (run-length)
	const svcIds = [...new Set(tripsRaw.map((t) => t.service_id))];
	const svcIdx = new Map(svcIds.map((s, i) => [s, i]));
	const { services, validFrom, validTo } = buildCalendar(
		svcIds, await read('calendar.txt'), await read('calendar_dates.txt')
	);
	if (!Number.isFinite(validTo)) throw new Error(`GTFS ${feed.id}: nessuna data di servizio per le linee selezionate`);

	// fermate
	const stops = new Map(stopsRaw.map((s) => [s.stop_id, { id: s.stop_id, n: s.stop_name, la: r5(+s.stop_lat), lo: r5(+s.stop_lon), r: new Set() }]));

	// stop_times per trip
	const byTrip = new Map();
	await scan('stop_times.txt', (st) => {
		if (!tripIds.has(st.trip_id)) return;
		let a = byTrip.get(st.trip_id);
		if (!a) byTrip.set(st.trip_id, (a = []));
		a.push([+st.stop_sequence, st.stop_id, secs(st.departure_time || st.arrival_time)]);
	});

	// raggruppa trip per route+direzione+pattern
	const routes = routesRaw.map((r) => ({
		id: r.route_id,
		name: feed.routeNames?.[r.route_id] ?? (r.route_short_name || r.route_long_name || r.route_id),
		type: +r.route_type,
		mode: MODE[+r.route_type] ?? 'bus',
		agency: agencies[r.agency_id] ?? r.agency_id
	}));
	const routeById = new Map(routes.map((r) => [r.id, r]));
	const patternsByRoute = new Map(); // routeId -> Map(key -> {dir, stops, shape, count, trips:[]})
	const stopDeps = new Map(); // stopId -> Map(routeId|headsignStop -> {r, h, t:[]})

	for (const t of tripsRaw) {
		const sts = byTrip.get(t.trip_id);
		const route = routeById.get(t.route_id);
		if (!sts || sts.length < 2 || !route) continue;
		byTrip.delete(t.trip_id);
		sts.sort((x, y) => x[0] - y[0]);
		const dir = t.direction_id === '0' || t.direction_id === '1' ? +t.direction_id : null;
		const key = dir + '|' + sts.map((s) => s[1]).join(',');
		let m = patternsByRoute.get(t.route_id);
		if (!m) patternsByRoute.set(t.route_id, (m = new Map()));
		let p = m.get(key);
		if (!p) m.set(key, (p = { dir, stops: sts.map((s) => s[1]), shape: t.shape_id, count: 0, first: Infinity, last: -Infinity }));
		p.count++;
		p.first = Math.min(p.first, sts[0][2]);
		p.last = Math.max(p.last, sts[0][2]);

		const svc = svcIdx.get(t.service_id);
		const lastStop = sts[sts.length - 1][1];
		for (let i = 0; i < sts.length - 1; i++) {
			const [, sid, dep] = sts[i];
			stops.get(sid)?.r.add(route.name);
			let g = stopDeps.get(sid);
			if (!g) stopDeps.set(sid, (g = new Map()));
			const gk = t.route_id + '|' + lastStop;
			let e = g.get(gk);
			if (!e) g.set(gk, (e = { r: route.name, i: route.id, m: route.mode, h: stops.get(lastStop)?.n ?? '', t: [] }));
			e.t.push([dep, svc]);
		}
	}

	if (!patternsByRoute.size) throw new Error(`GTFS ${feed.id}: nessuna corsa con fermate`);

	// Leggi solo i tracciati dei percorsi principali.
	const patterns = new Map();
	const mainShapeIds = new Set();
	for (const [id, group] of patternsByRoute) {
		const all = [...group.values()].sort((a, b) => b.count - a.count);
		const main = mainPatterns(all, (id) => stops.get(id)?.n || id);
		patterns.set(id, { all, main });
		for (const [p] of main) mainShapeIds.add(p.shape);
	}
	const shapes = new Map();
	await scan('shapes.txt', (p) => {
		if (!mainShapeIds.has(p.shape_id)) return;
		let a = shapes.get(p.shape_id);
		if (!a) shapes.set(p.shape_id, (a = []));
		a.push([+p.shape_pt_sequence, +p.shape_pt_lon, +p.shape_pt_lat]);
	});
	for (const [id, a] of shapes) shapes.set(id, a.sort((x, y) => x[0] - y[0]).map((p) => [p[1], p[2]]));

	rmSync(OUT, { recursive: true, force: true });
	mkdirSync(`${OUT}route`, { recursive: true });
	mkdirSync(`${OUT}stop`, { recursive: true });

	// scrivi route
	const routeIndex = [];
	for (const r of routes) {
		const { all, main: selected } = patterns.get(r.id) ?? { all: [], main: [] };
		const out = { ...r, dirs: [] };
		for (const [main, dir] of selected) {
			const sh = shapes.get(main.shape);
			out.dirs.push({
				dir,
				headsign: stops.get(main.stops[main.stops.length - 1])?.n ?? '',
				stops: main.stops,
				trips: main.count,
				first: main.first,
				last: main.last,
				shape: sh ? simplify(sh, 0.00005).map(([x, y]) => [r5(x), r5(y)]) : null
			});
			for (const sid of main.stops) stops.get(sid)?.r.add(r.name);
		}
		// varianti (altri pattern significativi): solo fermate extra
		out.variants = all
			.filter((p) => !selected.some(([main]) => main === p))
			.slice(0, 4)
			.map((p) => ({ dir: p.dir ?? -1, stops: p.stops, trips: p.count }));
		writeFileSync(`${OUT}route/${r.id}.json`, JSON.stringify(out));
		routeIndex.push({ id: r.id, name: r.name, mode: r.mode, agency: r.agency, from: out.dirs[0]?.stops[0], to: out.dirs[0]?.headsign, stops: out.dirs[0]?.stops.length ?? 0 });
	}

	// scrivi fermate
	const stopIndex = [];
	for (const s of stops.values()) {
		const rs = [...s.r].sort((a, b) => a.localeCompare(b, 'it', { numeric: true }));
		if (!rs.length) continue;
		stopIndex.push([s.id, s.n, s.la, s.lo, rs]);
		const deps = [...(stopDeps.get(s.id)?.values() ?? [])];
		for (const d of deps) d.t.sort((a, b) => a[0] - b[0]);
		writeFileSync(`${OUT}stop/${s.id}.json`, JSON.stringify({ id: s.id, n: s.n, la: s.la, lo: s.lo, deps }));
	}

	// rete compatta per il planner
	const network = routes.map((r) => {
		const f = JSON.parse(readFileSync(`${OUT}route/${r.id}.json`, 'utf8'));
		return { id: r.id, name: r.name, mode: r.mode, lines: [...f.dirs.map((d) => d.stops), ...f.variants.map((v) => v.stops)] };
	});
	writeFileSync(`${OUT}network.json`, JSON.stringify(network));
	writeFileSync(`${OUT}routes.json`, JSON.stringify(routeIndex));
	writeFileSync(`${OUT}stops.json`, JSON.stringify(stopIndex));
	writeFileSync(`${OUT}services.json`, JSON.stringify(services));
	writeFileSync(`${OUT}meta.json`, JSON.stringify({ built: new Date().toISOString(), validFrom, validTo, source }));
	const date = (day) => new Date(day * 864e5).toISOString().slice(0, 10);
	console.log(`${feed.id}: ${routeIndex.length} linee, ${stopIndex.length} fermate, orari dal ${date(validFrom)} al ${date(validTo)}`);
	const today = new Date().toLocaleDateString('sv-SE', { timeZone: 'Europe/Rome' });
	if (date(validTo) <= today) console.warn(`${feed.id}: il feed non ha orari dopo oggi (${today})`);
}

const [only, src] = process.argv.slice(2);
const enabled = feeds.filter((f) => f.enabled !== false);
const selected = only ? feeds.filter((f) => f.id === only) : enabled;
if (only && !selected.length) throw new Error(`GTFS: città sconosciuta (${only})`);
for (const f of selected) await build(f, src);
// Elenca solo le città abilitate con dati già generati.
const pub = enabled.filter((f) => existsSync(`${DATA}${f.id}/meta.json`))
	.map(({ enabled, gtfs, gtfsSource, agencyIds, routeNames, ...rest }) => rest);
writeFileSync(`${DATA}feeds.json`, JSON.stringify(pub));
