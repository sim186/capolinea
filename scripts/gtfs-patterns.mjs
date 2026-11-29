// Se il feed non indica la direzione, cerca il percorso con i capolinea invertiti.
// Usa i nomi perché le due direzioni possono avere ID di fermata diversi.
export function mainPatterns(sorted, stopName) {
	const explicit = [0, 1].flatMap((dir) => {
		const pattern = sorted.find((p) => p.dir === dir);
		return pattern ? [[pattern, dir]] : [];
	});
	if (explicit.length || !sorted.length) return explicit;
	const [first, ...rest] = sorted;
	const from = stopName(first.stops[0]);
	const to = stopName(first.stops.at(-1));
	const reverse = from !== to && rest.find(({ stops }) => stopName(stops[0]) === to && stopName(stops.at(-1)) === from);
	return reverse ? [[first, 0], [reverse, 1]] : [[first, 0]];
}
