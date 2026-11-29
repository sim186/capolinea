// Sorgente dati ATAC Roma: feed GTFS-RT "Service Alerts" pubblico di Roma Mobilità.
// È protobuf binario, qui decodificato con un mini-decoder wire-format senza dipendenze.
// Nota: il feed usa una numerazione campi non standard per Alert (causa=6, effetto=7,
// titolo=10, descrizione=11) e mette i numeri di linea nel campo url (5).
// Sono formati interni non documentati: possono cambiare senza preavviso.
import sanitizeHtml from 'sanitize-html';
import { readFileSync } from 'node:fs';
import faresStatic from './atac-fares.json' with { type: 'json' };

const URL_FEED = 'https://romamobilita.it/sites/default/files/rome_rtgtfs_service_alerts_feed.pb';
const URL_SOURCE = 'https://romamobilita.it/it/tecnologie/open-data';
const UA = 'Capolinea/0.1 (progetto open source indipendente)';

// ---------- protobuf wire format ----------
function decode(buf) {
	const out = [];
	let i = 0;
	const varint = () => {
		let r = 0n, s = 0n;
		while (true) {
			const b = buf[i++];
			r |= BigInt(b & 0x7f) << s;
			if (!(b & 0x80)) return r;
			s += 7n;
		}
	};
	while (i < buf.length) {
		const key = varint();
		const f = Number(key >> 3n), w = Number(key & 7n);
		if (w === 0) out.push([f, varint()]);
		else if (w === 2) { const l = Number(varint()); out.push([f, buf.subarray(i, i + l)]); i += l; }
		else throw new Error(`wire ${w} non gestito`);
	}
	return out;
}
const fields = (buf) => decode(buf);
const str = (v) => v.toString('utf8');
const num = (v) => Number(v);
// TranslatedString: standard translation(1) { text(1), language(2) },
// ma il produttore ATAC a volte scrive la translation a campo 2: proviamo entrambi.
const translated = (buf) => {
	try {
		for (const f of [1, 2]) {
			for (const [, t] of fields(buf).filter(([k]) => k === f)) {
				const txt = fields(t).find(([k]) => k === 1)?.[1];
				if (txt !== undefined) return str(txt);
				// il produttore ATAC a volte mette il testo direttamente nel campo translation
				if (/^[\x20-\x7e\u00a0-\uffff]*$/.test(str(t))) return str(t);
			}
		}
	} catch {
		// non è un messaggio protobuf valido: può essere testo diretto
	}
	// ultimo ricorso: il buffer contiene direttamente testo
	return /^[\x20-\x7e\u00a0-\uffff]*$/.test(str(buf)) ? str(buf) : '';
};

const CAUSE = { 1: 'unknown', 2: 'other', 3: 'technical', 4: 'strike', 5: 'demonstration', 6: 'accident', 7: 'holiday', 8: 'weather', 9: 'maintenance', 10: 'construction', 11: 'police', 12: 'medical' };
const EFFECT = { 1: 'no-service', 2: 'reduced', 3: 'delays', 4: 'detour', 5: 'modified', 6: 'other', 7: 'unknown', 8: 'stop-moved' };
// effetto -> etichetta breve e livello per lo stato dei servizi
const EFFECT_LABEL = {
	1: ['Non in servizio', 'bad'],
	2: ['Servizio ridotto', 'warn'],
	3: ['Ritardi', 'warn'],
	4: ['Deviazione', 'warn'],
	5: ['Percorso modificato', 'warn'],
	6: ['Servizio modificato', 'warn'],
	7: ['In servizio', 'ok'],
	8: ['Fermata spostata', 'warn']
};

const clean = (html) =>
	sanitizeHtml(html ?? '', {
		allowedTags: ['p', 'br', 'strong', 'b', 'em', 'i', 'u', 'ul', 'ol', 'li', 'a', 'h3', 'h4'],
		allowedAttributes: { a: ['href'] },
		allowedSchemes: ['http', 'https', 'mailto', 'tel'],
		transformTags: { a: sanitizeHtml.simpleTransform('a', { rel: 'noopener noreferrer', target: '_blank' }) }
	}).trim();

const kind = (cause, effect, title) => {
	if (cause === 'strike' || /sciopero/i.test(title)) return 'strike';
	if (effect === 'no-service' || effect === 'reduced') return 'closure';
	if (effect === 'detour' || effect === 'modified' || /deviazion|percorso|modificat/i.test(title)) return 'change';
	return 'info';
};

export async function fetchAtac({ routeNames = [] } = {}) {
	const res = await fetch(URL_FEED, { headers: { 'user-agent': UA } });
	if (!res.ok) throw new Error(`feed alert: HTTP ${res.status}`);
	const buf = Buffer.from(await res.arrayBuffer());
	const now = Math.floor(Date.now() / 1000);

	const names = new Set(routeNames.map((n) => n.toUpperCase()));
	const news = [];
	const byLine = new Map(); // nome linea -> { effectRank, status, detail }

	for (const [f, v] of fields(buf)) {
		if (f !== 2) continue; // FeedEntity
		const ent = fields(v);
		const id = ent.find(([k]) => k === 1)?.[1];
		const deleted = Number(ent.find(([k]) => k === 2)?.[1] ?? 0);
		const alertBuf = ent.find(([k]) => k === 5)?.[1];
		if (deleted || !alertBuf) continue;

		const alert = fields(alertBuf);
		// periodo di validità: attivo se ora in [start, end] (con margini se mancano)
		let from = null, to = null;
		for (const [, p] of alert.filter(([k]) => k === 1)) {
			const t = fields(p);
			from = t.find(([k]) => k === 1)?.[1];
			to = t.find(([k]) => k === 2)?.[1];
			if (to === undefined || Number(to) >= now) break;
		}
		if (to !== undefined && Number(to) < now) continue;

		const routes = alert.filter(([k]) => k === 5).map(([, t]) => translated(t)).filter(Boolean);
		const cause = CAUSE[Number(alert.find(([k]) => k === 6)?.[1] ?? 0)] ?? 'unknown';
		const effect = EFFECT[Number(alert.find(([k]) => k === 7)?.[1] ?? 0)] ?? 'unknown';
		const title = alert.filter(([k]) => k === 10).map(([, t]) => translated(t))[0] ?? '';
		const body = alert.filter(([k]) => k === 11).map(([, t]) => translated(t))[0] ?? '';
		if (!title && !body) continue;

		const lines = routes.filter((r) => names.has(r.toUpperCase()));
		const first = lines[0] ?? routes[0] ?? '';
		news.push({
			id: `atac-${id}`,
			date: from ? new Date(Number(from) * 1000).toISOString().slice(0, 10) : null,
			title: title || `Avviso linea ${first}`,
			summary: '',
			body: clean(body.replace(/</g, '&lt;')).replace(/\n+/g, '<br>'),
			kind: kind(cause, effect, `${title} ${body}`),
			lines,
			url: first ? `https://muoversiaroma.it/it/linea?numero=${encodeURIComponent(first)}` : URL_SOURCE
		});

		// stato servizi: per linea tiene l'avviso più severo/valido
		const [label, lvl] = EFFECT_LABEL[Number(alert.find(([k]) => k === 7)?.[1] ?? 0)] ?? ['Avvisi in corso', 'warn'];
		for (const r of lines) {
			const prev = byLine.get(r);
			const rank = { bad: 0, warn: 1, ok: 2 }[lvl];
			if (!prev || rank < prev.rank) byLine.set(r, { rank, label, lvl, title: title || body });
		}
	}

	// categoria per lo stato: metro secondo i nomi officiali del GTFS (MEA/MEB/MEB1/MEC)
	const services = [...byLine.entries()].map(([name, s]) => ({
		name,
		type: /^ME[ABC]1?$/.test(name.toUpperCase()) ? 'Metro' : 'Bus',
		category: /^ME[ABC]1?$/.test(name.toUpperCase()) ? 'Metro' : 'Bus',
		status: s.label,
		detail: s.title,
		level: s.lvl
	}));

	return {
		news,
		status: { services, elevators: [] },
		fares: {
			scopes: faresStatic.scopes,
			fines: faresStatic.fines,
			info: [
				{
					title: 'Nota di verifica',
					html: faresStatic.verified
						? `<p>Tariffe urbane curate dal progetto Capolinea, verificate manualmente il ${faresStatic.verified} sul sito/app ATAC.</p>`
						: `<p><strong>Tariffe non ancora verificate manualmente</strong>: i valori sono quelli noti ma il sito ATAC blocca la lettura automatica. Verifica sul sito o sull'app ufficiale ATAC prima di fare affidamento sui numeri.</p>`
				}
			],
			source: 'https://www.atac.roma.it/titoli-di-viaggio'
		},
		parking: [],
		lines: {}
	};
}
