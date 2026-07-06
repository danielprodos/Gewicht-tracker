# Gewicht-tracker

Een client-side gewicht-tracker (React + Vite + TypeScript). Je voert dagelijks je gewicht in
en krijgt direct een dashboard, een interactieve grafiek, voortgang naar je streefgewicht,
statistieken en een kalenderoverzicht. **Alle gegevens blijven lokaal in je browser**
(`localStorage`) — er is geen backend en niets wordt verstuurd. Maak zelf back-ups via
Instellingen.

## Functies

- **Dagelijkse invoer** — datum + gewicht (+ optionele notitie). Eén meting per dag; opnieuw
  opslaan op dezelfde datum overschrijft.
- **Dashboard-kaarten** — huidig gewicht, verschil t.o.v. vorige meting, totale verandering,
  afstand tot streefgewicht en BMI.
- **Interactieve grafiek** — verloop met filters (7d / 30d / 90d / 6 mnd / alles), een
  streefgewichtlijn en een aan/uit te zetten 7-daags voortschrijdend gemiddelde.
- **Voortgangsbalk** — van start- naar streefgewicht met instelbare tussendoelen.
- **Geschiedenistabel** — alle metingen met dagverschil; per rij bewerken of verwijderen.
- **Statistieken** — laagste/hoogste/gemiddeld gewicht, tempo per week, periode en huidige
  log-reeks.
- **Kalenderweergave** — maandrooster; gelogde dagen tonen het gewicht, klik laadt de datum
  in het invoerformulier.
- **Instellingen** — streefgewicht, startgewicht, lengte (voor BMI), aantal tussendoelen,
  CSV-export/-import, JSON-back-up/-herstel en alles wissen.
- **Dark mode** — schakelbaar in de header.

## Lokaal draaien

Vereist [Node.js](https://nodejs.org) 18+.

```bash
npm install
npm run dev      # dev-server (meestal http://localhost:5173)
```

Builden en de productie-build bekijken:

```bash
npm run build    # statische build in dist/
npm run preview
```

## Data importeren/exporteren

- **CSV-export** schrijft kolommen `datum, gewicht_kg, notitie`.
- **CSV-import** herkent flexibele koppen (`datum`/`date`, `gewicht`/`weight`/`kg`,
  `notitie`/`note`) en datums als `YYYY-MM-DD` of `DD-MM-JJJJ`. Import voegt samen met
  bestaande data; bij een dubbele datum wint de import.
- **JSON-back-up** bevat metingen én instellingen en zet alles in één keer terug.

## Deployen

De build is volledig statisch (`dist/`). Elke statische host werkt (Vercel, Netlify,
GitHub Pages). Bij Vercel/Netlify: build command `npm run build`, output directory `dist`.
Omdat alle data lokaal in de browser staat, is de data per apparaat/browser — gebruik de
back-upfunctie om over te zetten.
