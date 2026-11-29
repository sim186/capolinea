import { deepEqual } from 'node:assert/strict';
import { test } from 'node:test';
import { mainPatterns } from './gtfs-patterns.mjs';

const pattern = (dir, ...stops) => ({ dir, stops });

test('keeps the busiest pattern in each stated direction', () => {
	const forward = pattern(0, 'A', 'B');
	const reverse = pattern(1, 'B', 'A');
	const sorted = [pattern(null, 'A', 'C'), forward, pattern(0, 'A', 'D'), reverse];
	deepEqual(mainPatterns(sorted, (id) => id), [[forward, 0], [reverse, 1]]);
});

test('finds the return trip by terminal names when direction and platform IDs do not match', () => {
	const forward = pattern(null, 'A1', 'B1');
	const branch = pattern(null, 'A1', 'C1');
	const reverse = pattern(null, 'B2', 'A2');
	deepEqual(mainPatterns([forward, branch, reverse], (id) => id[0]), [[forward, 0], [reverse, 1]]);
});

test('keeps one main pattern when there is no return trip', () => {
	const loop = pattern(null, 'A', 'B', 'A');
	deepEqual(mainPatterns([loop], (id) => id), [[loop, 0]]);
});
