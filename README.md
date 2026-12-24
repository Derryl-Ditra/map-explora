# Map Explora - Under 5 Activities

Map of baby, toddler and preschool classes (under 5 years) across Jakarta, Bintaro and Jabodetabek, with branch-confirmed age eligibility. Mobile-first, installable as a PWA where the browser allows it.

Live: https://derryl-ditra.github.io/map-explora/

## What it does

- Dark and light vector map with places for children aged 0 to 59 months.
- Filters for age, activity, area and search; optional straight-line nearby sorting.
- Directions opens Google Maps from its current location to the selected place. No in-app routing, ETA, arrival detection or live tracking.
- Approximate or cautioned pins open a named Google Maps search instead of coordinate directions.
- Share a place with the live map link. Report-a-problem notes stay on your device.

## Data honesty

- Only officially listed places are shown. Other records remain in the dataset but are hidden.
- Brand age claims do not confirm a branch. Branch-confirmed ages and unconfirmed claims are labelled separately.
- Distances in the app are straight-line estimates, not driving distance.
- Sources, check dates and uncertainty notes are shown where recorded. Confirm the branch and class before visiting.

## Stack

Next.js 16 static export, React 19, Tailwind CSS 4, MapLibre GL 6, OpenFreeMap vector tiles. Directions open Google Maps; no routing server or API key is needed.

## Development

```bash
npm install
npm run dev
```

Build and export:

```bash
npm run build   # static export lands in out/
```

Preview the export the way GitHub Pages serves it, under the `/map-explora/` base path:

```bash
node scripts/serve-export.mjs 3000   # http://127.0.0.1:3000/map-explora/
```

The stylesheets in `out/` are linked as `/map-explora/_next/...`, so serving `out/` at the site root makes them 404 and every page renders unstyled. Preview through a server mounted at that path.

Deployment runs through GitHub Actions on push to `main`.

## Privacy

Location is read once on opening the app, and again when you tap Locate. The latest fix is cached on your device for nearby sorting; there is no live location tracking or position history. Map tiles come from OpenFreeMap, which sees the map area requested. Directions sends only the selected destination to Google Maps; Google Maps obtains the starting location itself. Its route settings, traffic and restrictions apply there, not in this app. Check tolls and ganjil/genap settings before travelling. Report-a-problem notes stay in localStorage on your device.

## Icon credit

The app icon uses the "horse-toy" outline from [Tabler Icons](https://github.com/tabler/tabler-icons), MIT License, Copyright (c) 2020-2026 Pawel Kuna. See `public/ICON-LICENSE.txt`. PNG and ico files are generated into `public/` by `scripts/decode-icons.mjs` before dev and build.

## Public discovery

`/activities/` links to area and activity guides generated from the same provider-listed records as the map. `/venues.json` exports those records with evidence and uncertainty preserved. Its top-level `dataNotice` holds provenance and data-limit metadata; `venues` holds the records. `/sitemap.xml` lists public page URLs. No separate agent-only pages, inferred class availability or citation guarantees. See `docs/discovery-qa.md` for checks and the GitHub Pages root-robots limitation.
