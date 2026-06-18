# Lazy Susan — Performance Fee Dashboard

Een live, deelbaar dashboard dat de dagelijkse omzetcijfers **rechtstreeks uit een
gepubliceerde Google Sheet** leest, de performance fee berekent en verzorgd toont. De app
is volledig client-side (React + Vite + TypeScript); er is geen backend en geen
browser-opslag. De Google Sheet is de enige bron van waarheid — jij vult de data op één
plek bij, iedereen met de deploy-URL ziet dezelfde, actuele cijfers.

De app ververst automatisch elke 5 minuten en heeft een handmatige **Ververs**-knop.

---

## Lokaal draaien

Vereist: [Node.js](https://nodejs.org) 18+ (incl. npm).

```bash
npm install      # dependencies installeren
npm run dev      # dev-server starten (meestal http://localhost:5173)
```

Builden en de productie-build lokaal bekijken:

```bash
npm run build    # statische build in dist/
npm run preview  # serveer de build lokaal ter controle
```

---

## Configuratie — waar pas je wat aan?

Alles wat je kunt instellen staat in **één bestand**: het `CONFIG`-object bovenaan
[`src/config.ts`](src/config.ts).

| Sleutel       | Betekenis                                              |
|---------------|--------------------------------------------------------|
| `csvUrl`      | URL van de gepubliceerde Google-Sheet-CSV (tabblad Dagstanden) |
| `grossTarget` | Bruto target in £ (alleen ter referentie)              |
| `nettTarget`  | Netto target in £                                      |
| `threshold`   | Drempel in £ (= 85% van netto target; eerste fee vanaf hier) |
| `feePct`      | Fee-percentage over netto boven de drempel             |
| `fx`          | Wisselkoers £ → € (alleen de fee wordt omgerekend)     |
| `refreshMs`   | Auto-refresh interval in milliseconden                 |
| `colors`      | Kleurenpalet                                           |

### Hoe de Google Sheet eruit moet zien

Tabblad **Dagstanden**, eerste rij = kolomkoppen. De app gebruikt alleen de eerste drie
kolommen (de rest wordt genegeerd):

| Datum        | Bruto (£)   | Netto (£)   |
|--------------|-------------|-------------|
| 15-06-2026   | 3.301.378   | 2.759.809   |
| 18-06-2026   | 3.431.180   | 2.868.562   |

Publiceren: **Bestand → Delen → Publiceren op het web → tabblad Dagstanden → CSV**. Plak de
resulterende URL in `CONFIG.csvUrl`. Datums mogen `dd-mm-jjjj` of `jjjj-mm-dd` zijn; getallen
mogen geformatteerd binnenkomen (`£3.301.378`, `3,301,378`, `3301378`). De **laatste rij op
datum** is de huidige stand.

---

## Deployen (de deelbare link)

De build is statisch, dus elke statische host werkt. Twee aanraders:

### Vercel (aanbevolen)

**Optie A — via het dashboard (geen CLI nodig):**
1. Zet deze map in een Git-repo (GitHub/GitLab/Bitbucket).
2. Ga naar [vercel.com](https://vercel.com) → **Add New… → Project** → importeer de repo.
3. Vercel detecteert Vite automatisch (build command `npm run build`, output `dist`).
   Klik **Deploy**.
4. Na de build krijg je een publieke URL zoals `https://lazy-susan.vercel.app` — **dat is de
   deelbare link**. Je vindt hem ook later terug op het project-dashboard onder *Domains*.

**Optie B — via de CLI:**
```bash
npm i -g vercel
vercel            # eerste keer: inloggen + project koppelen
vercel --prod     # productie-deploy; print de publieke URL
```

### Netlify (alternatief)

**Via het dashboard:** [app.netlify.com](https://app.netlify.com) → **Add new site → Import
an existing project** → repo kiezen → build command `npm run build`, publish directory
`dist` → **Deploy**. De publieke URL (bijv. `https://lazy-susan.netlify.app`) staat
bovenaan het site-overzicht.

**Via de CLI:**
```bash
npm i -g netlify-cli
netlify deploy --build --prod    # print de publieke URL ("Website URL")
```

Na deployen: data bijwerken doe je uitsluitend in de Google Sheet — geen nieuwe deploy
nodig. Het dashboard pikt wijzigingen op bij de volgende auto-refresh of via **Ververs**.

---

## ⚠️ Privacy — belangrijk

De gepubliceerde CSV én de deploy-URL zijn **openbaar voor iedereen met de link**. Het gaat
om vertrouwelijke klantcijfers. Behandel de deploy-URL als gevoelig en deel hem niet breder
dan nodig. Twee manieren om het af te schermen:

1. **Toegangsbeveiliging op de host.** Zet een wachtwoord/access-control op de deploy:
   - *Vercel:* Project → **Settings → Deployment Protection → Password Protection** (Pro-plan),
     of beperk tot teamleden.
   - *Netlify:* Site → **Site configuration → Access control → Password protection / Visitor
     access**.

2. **Houd de CSV niet-publiek en lees via de Google Sheets API.** Stop met publiceren van de
   sheet en lees in plaats daarvan met een **service-account**:
   - Maak in Google Cloud een service-account aan, download de JSON-sleutel, en deel de
     sheet met het service-account-e-mailadres (alleen-lezen).
   - Omdat een service-account-sleutel **geheim** is, mag die niet in client-side code. Je
     hebt dan een kleine backend/serverless-functie nodig (bijv. een Vercel/Netlify
     Function) die met de Sheets API de data ophaalt en aan de frontend doorgeeft. De
     frontend roept dan die functie aan in plaats van de publieke CSV-URL.
   - Dit is een uitbreiding op de huidige opzet; vraag erom als je wilt dat ik die
     serverless-laag toevoeg.

---

## Fee-model

De fee loopt over **netto** boven de drempel; alleen de fee wordt naar euro's omgerekend.

```
feeGbp = max(0, (feePct/100) × (netto − threshold))
feeEur = feeGbp × fx
```

- Onder de drempel is de fee €0 (status **oranje**, "Onder drempel — £X te gaan").
- Op/boven de drempel is de fee positief (status **groen**, "Boven drempel — fee actief").

De berekening staat in [`src/lib/fee.ts`](src/lib/fee.ts); het CSV-parsen in
[`src/lib/parse.ts`](src/lib/parse.ts).
