# Topout

A web app that shows **properties under construction**: progress photos over time, an estimated final render you can compare against today's site photo, and a cost breakdown (budget, spend, forecast).

Everything in the repo runs on **generated sample data and images**, so you can click through it right away and swap in real content later.

## What you get

- **Project list**: cards with the latest site photo, a final-render thumbnail, % built, budget, starting price and handover date. Filter by stage and type, search, sort.
- **Project page**:
  - *Today vs. final* slider: drag to compare any site photo with the estimated final render (day or evening view).
  - **3D view**: an orbitable model of the building on a clean studio background. A slider scrubs from foundation to finished, with scaffolding and a crane along the way.
  - Progress photo timeline, milestones, cost by category, forecast vs. budget, sales and pricing.
- **Small JSON API** (Express + Zod) and a **static demo build** that needs no server.

## Stack

| Layer | Choice | Why |
| --- | --- | --- |
| Frontend | React 19, Vite, TypeScript, Tailwind CSS v4, React Router | Fast to build, easy to hire for, great image-heavy UI |
| Backend | Node, Express 5, TypeScript, Zod | One language end to end; validated input and data |
| Data | `server/data/properties.json` behind a repository class | No database to install; swap for Postgres later without touching routes |
| Media | `server/public/images` (SVG samples) | Replace with real photos or S3/CDN URLs |
| 3D | three.js, loaded on demand | Simple massing model per property (`model` in the JSON); swap in real glTF models later |

See [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) for the full picture.

## Run it

Requires Node 20+.

```bash
npm install
npm run dev        # API on :4000, web on http://localhost:5173
```

Production-style (one process serves API, images and the built site):

```bash
npm run build
npm start          # http://localhost:4000
```

Other commands:

```bash
npm test                 # API tests (node:test)
npm run typecheck        # server + web
npm run build:demo       # static build in web/dist-demo (no API needed)
npm run generate:sample  # regenerate sample images and data (needs Python 3)
```

## API

| Method and path | Purpose |
| --- | --- |
| `GET /api/health` | Liveness check |
| `GET /api/stats` | Portfolio totals, stage counts, property types |
| `GET /api/properties?q=&status=&type=&sort=` | List summaries. `sort` is `progress`, `eta`, `budget` or `name` |
| `GET /api/properties/:slug` | Full property: photos, renders, milestones, costs |
| `GET /images/...` | Static photos and renders |

## Use real data

1. Edit `server/data/properties.json` (shape: `server/src/schema.ts`). Image fields are paths such as `images/my-project/photo-1.jpg`.
2. Drop the files into `server/public/images/my-project/`.
3. Restart the API. The server validates the file on startup and tells you what is wrong.

## Roadmap ideas

- Admin screen to upload photos and update progress and costs
- Postgres + object storage, then auth for developers and buyers
- Photo-sequence time-lapse and automatic progress estimates
