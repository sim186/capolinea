const weekdays = ['sunday', 'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday'];
const dayNum = (ymd) => Math.floor(Date.UTC(+ymd.slice(0, 4), +ymd.slice(4, 6) - 1, +ymd.slice(6, 8)) / 864e5);

// Applica le eccezioni al calendario settimanale. Alcuni feed hanno solo eccezioni.
export function buildCalendar(serviceIds, calendar, exceptions) {
	const byService = new Map(serviceIds.map((id) => [id, new Set()]));
	for (const c of calendar) {
		const days = byService.get(c.service_id);
		if (!days) continue;
		const end = dayNum(c.end_date);
		for (let day = dayNum(c.start_date); day <= end; day++) {
			const weekday = weekdays[((day + 4) % 7 + 7) % 7]; // 1970-01-01: giovedì
			if (c[weekday] === '1') days.add(day);
		}
	}
	for (const c of exceptions) {
		const days = byService.get(c.service_id);
		if (!days) continue;
		const day = dayNum(c.date);
		if (c.exception_type === '1') days.add(day);
		if (c.exception_type === '2') days.delete(day);
	}

	let validFrom = Infinity, validTo = -Infinity;
	const services = serviceIds.map((id) => {
		const runs = [];
		for (const day of [...byService.get(id)].sort((a, b) => a - b)) {
			validFrom = Math.min(validFrom, day);
			validTo = Math.max(validTo, day);
			const last = runs.length - 1;
			if (last >= 0 && day === runs[last] + 1) runs[last] = day;
			else runs.push(day, day);
		}
		return runs;
	});
	return { services, validFrom, validTo };
}
