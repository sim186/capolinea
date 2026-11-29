# City expansion

Feed checks: November 29, 2026. Capolinea now configures Torino as a non-commercial pilot with GTT urban service only.

## Recommendation

Pilot Torino first if Capolinea stays non-commercial. Prioritize Milano if commercial use is a goal. Bologna and Firenze are good follow-ups.

Capolinea configures Napoli, Roma, and Torino in [`feeds/feeds.json`](../feeds/feeds.json). Keep the first release for each new city to lines, stops, maps, and scheduled departures. Alerts, fares, and parking need separate sources.

## Torino: urban pilot

- [GTT's official timetable ZIP](https://www.gtt.to.it/open_data/gtt_gtfs.zip) includes metro, tram, urban and suburban buses, and tourist routes. The pilot filters the feed to the urban agency. The tested snapshot yielded 139 routes and 3,707 stops.
- The importer now applies weekly service rules and adds or removes exception dates. See the [GTFS schedule reference](https://gtfs.org/documentation/schedule/reference/#calendartxt) and [`scripts/gtfs-calendar.mjs`](../scripts/gtfs-calendar.mjs).
- [GTT's terms](https://www.gtt.to.it/gtt_gtfs_license.html) permit non-commercial use only. The site must credit “Data source: GTT S.p.A. – Gruppo Torinese Trasporti” and link to [GTT](https://www.gtt.to.it). GTT requires prior written authorization for commercial use, including advertising-based apps.

## Milano: strongest choice if license flexibility matters

- [Comune di Milano's dataset](https://dati.comune.milano.it/dataset/ds929-orari-del-trasporto-pubblico-locale-nel-comune-di-milano-in-formato-gtfs) lists a Creative Commons Attribution license. AMAT generates it from ATM's scheduled service for Milano and the urban area. The tested [ZIP](https://dati.comune.milano.it/gtfs.zip) contains 170 routes: 5 metro, 17 tram, and 148 routes classified as bus. It does not provide full regional rail coverage.
- The archive was about 24 MiB compressed. `stop_times.txt` alone was 308 MB uncompressed. The existing Node 22 importer ran out of memory at its default heap limit. Reduce peak memory during import, then test the full GitHub Pages build before adding Milano to the city list.
- The tested snapshot listed November 30, 2026, as the end date for both surface and metro service. Check that the feed covers future dates before every deployment.

## Follow-ups

- **Bologna:** [TPER's data portal](https://solweb.tper.it/web/tools/open-data/open-data.aspx) publishes its Bologna bus network under CC BY 3.0 Italy. The portal lists versioned downloads, so resolve the current version instead of pinning the ZIP URL. The old importer found no active service IDs on November 29 or 30, 2026. Weekly service rules and exceptions yielded 3,114 and 8,525 scheduled trips, respectively, on those dates.
- **Firenze:** [Regione Toscana's timetable dataset](https://dati.toscana.it/dataset/rt-oraritb) lists a Creative Commons Attribution license. It publishes a separate GEST tram feed and a broader Autolinee Toscane bus feed. Start with trams, or filter the bus feed to the Firenze area before combining them.
