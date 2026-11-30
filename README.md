# Capolinea

Sito minimale (mobile first, Material Design 3, sapore "mappa della metro") per capire
linee, fermate e partenze del trasporto pubblico di Napoli, Roma, Torino, Firenze e Bologna.

> Progetto indipendente e open source. **Non è un sito ufficiale degli operatori.**
> Gli orari sono quelli *programmati* dei feed GTFS pubblici. Non includono ritardi,
> soppressioni o scioperi.

## Cosa fa

- **Cerca** linee e fermate, anche con "fermate vicine" dalla posizione
- **Avvisi** (dove disponibili): scioperi, chiusure, deviazioni e stato dei servizi
- **Biglietti e abbonamenti**: tariffe ufficiali per ambito (aziendali e integrate) e sanzioni
- **Parcheggi**: parcheggi di interscambio con stato, orari, posti, tariffe e marker sulla mappa
- **Linee**: schema a linea con fermate, interscambi, avvisi, orari e frequenza indicati dall'azienda
- **Fermata**: prossime partenze programmate, anche nei giorni successivi
- **Mappa**: fermate e tracciati (MapLibre + OpenStreetMap)
- **Percorso A→B**: stima per capire *quali linee prendere* (non basata sugli orari)

## Come funziona

Nessun backend. Due script generano JSON statici in `static/data/<città>/`:

- `npm run data` — scarica il GTFS di ogni feed e lo converte (linee, fermate, partenze, shape)
- `npm run news` — scarica notizie, scioperi, stato servizi, tariffe, parcheggi e testi delle linee dalla sorgente dell'azienda

Il sito è una SPA SvelteKit statica che legge quei file. Una GitHub Action
(`.github/workflows/deploy.yml`) ricostruisce e pubblica su GitHub Pages ogni 30 minuti.

```bash
npm install
npm run data && npm run news
npm run dev
npm test                               # test dell'importatore GTFS
npm run build                          # output in build/
BASE_PATH=/capolinea SITE_URL=https://sim186.github.io/capolinea npm run build # hosting in sottocartella
```

## SEO e indicizzazione

La build genera pagine HTML indicizzabili per la home, le città, gli elenchi delle linee e le singole linee disponibili nei dati. Genera anche `sitemap.xml`, `robots.txt` e i metadati Open Graph con un'immagine di anteprima. Le altre pagine rimangono nella SPA e non sono incluse nella sitemap. I dati GTFS devono essere presenti prima della build.

`SITE_URL` deve essere l'URL pubblico completo, senza slash finale, e il suo percorso deve coincidere con `BASE_PATH`. Il workflow usa `https://capolinea.sim1.org`; GitHub Pages deve essere configurato con questo dominio personalizzato e senza percorso base. Dopo il deploy, verifica il dominio in Google Search Console e invia `sitemap.xml`; controlla anche che DNS e HTTPS funzionino. La scansione e l'indicizzazione restano a discrezione dei motori di ricerca.

## Statistiche facoltative

Imposta `VITE_POSTHOG_PROJECT_TOKEN` e `VITE_POSTHOG_HOST` nelle variabili di GitHub Actions. Per lo sviluppo locale, copiale da `.env.example` a `.env.local`. Senza queste variabili il sito non carica PostHog. Anche con PostHog configurato, il sito invia eventi solo dopo il consenso dal riquadro «Privacy e statistiche».

I tre eventi sono `capolinea_opened`, `city_selected` e `departure_board_opened`. Le fonti riconosciute in `utm_source` sono `reddit_bologna`, `reddit_firenze`, `reddit`, `facebook`, `telegram`, `sim1` e `github`. Le visite da localhost hanno la fonte `internal_test` e vanno escluse dai grafici di produzione.

## Dominio personalizzato

Per usare `capolinea.sim1.org`, aggiungi un record DNS `CNAME` da `capolinea` a `sim186.github.io.`. Imposta `capolinea.sim1.org` in **Settings → Pages → Custom domain** e attiva **Enforce HTTPS** quando il certificato è pronto. Il workflow usa il percorso base indicato da GitHub Pages.

## Aggiungere una città / azienda

1. Aggiungi un oggetto a `feeds/feeds.json` (id, nome, URL GTFS, centro mappa, colori delle linee).
2. `npm run data` genera `static/data/<id>/`. Il sito la serve su `/<id>`.
3. Per avvisi e stato servizi serve una sorgente in `scripts/sources/` (vedi `anm.mjs`):
   una funzione che restituisce `{ news, status }`. Registrala in `scripts/fetch-news.mjs`
   e imposta `"news": "<nome>"` nel feed. Senza sorgente, la pagina Avvisi mostra solo che non ci sono dati.

## Sorgenti dati e correttezza

- **GTFS**: feed pubblici degli operatori, elencati in [`feeds/feeds.json`](feeds/feeds.json).
- **Torino**: metro M1, tram e bus della rete urbana GTT. Per avvisi e biglietti consulta GTT.
  [Data source: GTT S.p.A. – Gruppo Torinese Trasporti](https://www.gtt.to.it).
  La [licenza dei dati GTT](https://www.gtt.to.it/gtt_gtfs_license.html) consente solo l'uso non commerciale, salvo autorizzazione scritta.
- **Firenze**: tramvia GEST (T1 e T2), senza bus. Fonte: [Regione Toscana](https://dati.toscana.it/dataset/rt-oraritb), CC BY.
- **Bologna**: rete bus metropolitana. Fonte: [TPER](https://solweb.tper.it/web/tools/open-data/open-data.aspx), CC BY 3.0 Italia.
- **Avvisi ANM**: il sito ANM è una piattaforma Salesforce; `scripts/sources/anm.mjs` legge gli stessi
  endpoint pubblici (accesso guest, sola lettura) che il sito usa nel browser. Sono interni e non
  documentati: possono cambiare o rompersi. Se falliscono, il sito resta in piedi senza avvisi.
  Ogni notizia rimanda alla pagina originale. L'HTML delle notizie è sanitizzato in fase di build.
- Il testo dei comunicati è dell'azienda. Un accordo esplicito con ANM sarebbe l'ideale.

## Limiti noti

- Il planner usa tempi medi di percorrenza e attesa, non gli orari reali.
- Capolinea non usa dati in tempo reale.
- Mappa: tile OSM pubbliche, adatte a traffico basso; per produzione usare un provider dedicato.

## Licenza

Codice: [MIT](LICENSE). Dati: © aziende di trasporto; mappe © OpenStreetMap contributors.
