import assert from 'node:assert/strict';
import test from 'node:test';
import { buildCalendar } from './gtfs-calendar.mjs';

const day = (iso) => Date.parse(iso) / 864e5;

test('combines the weekly calendar with added and removed service dates', () => {
	const { services, validFrom, validTo } = buildCalendar(['weekday', 'special', 'unused'], [
		{ service_id: 'weekday', start_date: '20261127', end_date: '20261201', friday: '1', monday: '1', tuesday: '1' },
		{ service_id: 'unselected', start_date: '20261225', end_date: '20261225', friday: '1' }
	], [
		{ service_id: 'weekday', date: '20261127', exception_type: '2' },
		{ service_id: 'weekday', date: '20261130', exception_type: '1' },
		{ service_id: 'special', date: '20261205', exception_type: '1' },
		{ service_id: 'unselected', date: '20261206', exception_type: '1' }
	]);
	assert.deepEqual(services, [[day('2026-11-30'), day('2026-12-01')], [day('2026-12-05'), day('2026-12-05')], []]);
	assert.equal(validFrom, day('2026-11-30'));
	assert.equal(validTo, day('2026-12-05'));
});

test('supports feeds that publish service dates without a weekly calendar', () => {
	const { services } = buildCalendar(['daily'], [], [
		{ service_id: 'daily', date: '20261202', exception_type: '1' },
		{ service_id: 'daily', date: '20261130', exception_type: '1' },
		{ service_id: 'daily', date: '20261201', exception_type: '1' }
	]);
	assert.deepEqual(services, [[day('2026-11-30'), day('2026-12-02')]]);
});
