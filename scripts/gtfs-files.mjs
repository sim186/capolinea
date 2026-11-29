import { createReadStream, existsSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { pipeline } from 'node:stream/promises';
import { parse } from 'csv-parse';
import yauzl from 'yauzl';

// Legge un CSV alla volta, senza caricare stop_times.txt per intero in memoria.
export async function openGtfs(src, url) {
	let open, close;
	if (src && statSync(src).isDirectory()) {
		open = (name) => {
			const path = join(src, name);
			return existsSync(path) ? createReadStream(path) : null;
		};
		close = () => {};
	} else {
		let zip;
		if (src) {
			zip = await yauzl.openPromise(src, { autoClose: false });
		} else {
			const response = await fetch(url, { signal: AbortSignal.timeout(120_000) });
			if (!response.ok) throw new Error(`GTFS ${url}: HTTP ${response.status}`);
			zip = await yauzl.fromBufferPromise(Buffer.from(await response.arrayBuffer()));
		}
		const entries = new Map();
		try {
			for await (const entry of zip.eachEntry()) entries.set(entry.fileName, entry);
		} catch (error) {
			zip.close();
			throw error;
		}
		open = (name) => entries.has(name) ? zip.openReadStreamPromise(entries.get(name)) : null;
		close = () => zip.close();
	}

	async function scan(name, accept) {
		const input = await open(name);
		if (!input) return;
		await pipeline(input, parse({
			bom: true, columns: true, skip_empty_lines: true, relax_quotes: true, relax_column_count: true,
			on_record: (row, context) => context.error ? null : row
		}), async (rows) => {
			for await (const row of rows) accept(row);
		});
	}

	return {
		scan,
		async read(name, select = () => true) {
			const rows = [];
			await scan(name, (row) => { if (select(row)) rows.push(row); });
			return rows;
		},
		close
	};
}
