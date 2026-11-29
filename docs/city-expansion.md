# City coverage

Capolinea enables five cities in [`feeds/feeds.json`](../feeds/feeds.json). Firenze and Bologna have lines, stops, maps, and scheduled departures. They do not have alerts, fares, or parking data.

## Milano (not yet published)

Milano stays disabled until the publisher releases a new schedule. Run `npm run data -- milano` to test the feed without adding the city to the picker. Check that the schedule covers future dates, then remove `"enabled": false` to publish it.

- [Comune di Milano and AMAT](https://dati.comune.milano.it/dataset/ds929-orari-del-trasporto-pubblico-locale-nel-comune-di-milano-in-formato-gtfs) publish ATM schedules for Milano and the urban area under CC BY. This feed does not cover regional rail.
- The November 29, 2026 build produced 170 lines and 4,915 stops. The five metro lines omit GTFS `direction_id`. The importer selects return trips by matching the terminal names in reverse order.
- The importer reads CSV files as streams so it can handle Milano's 308 MB `stop_times.txt` with the default Node heap.
- The tested Milano feed covers service through November 30, 2026. The importer logs the last service date and warns if the feed has no dates after today. The app marks expired schedules.

## Firenze

- [Regione Toscana](https://dati.toscana.it/dataset/rt-oraritb) publishes the GEST tram feed under CC BY. The November 29, 2026 build produced two lines and 61 stops.
- Capolinea does not include Firenze buses. The separate Autolinee Toscane feed covers the whole region and needs a city filter before use.

## Bologna

- [TPER](https://solweb.tper.it/web/tools/open-data/open-data.aspx) publishes the Bologna metropolitan bus network under [CC BY 3.0 Italy](https://creativecommons.org/licenses/by/3.0/it/).
- The importer reads the portal to find the latest version of `gommagtfsbo`. The November 29, 2026 build produced 237 lines and 6,332 stops.

## Torino

- [GTT's timetable feed](https://www.gtt.to.it/open_data/gtt_gtfs.zip) includes metro, tram, urban and suburban buses, and tourist routes. Capolinea imports the urban agency only.
- [GTT's terms](https://www.gtt.to.it/gtt_gtfs_license.html) permit non-commercial use only. The site must credit “Data source: GTT S.p.A. – Gruppo Torinese Trasporti” and link to [GTT](https://www.gtt.to.it). Commercial use requires prior written authorization.
