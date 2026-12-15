# Architecture

```mermaid
flowchart LR
  subgraph Browser["Frontend: React + Vite + Tailwind"]
    List["Property list<br/>filters, progress"]
    Detail["Property page<br/>photo timeline, cost panel"]
    Slider["Compare slider<br/>site photo vs final render"]
  end
  subgraph API["Backend: Express + Zod"]
    Routes["/api/properties<br/>/api/properties/:slug<br/>/api/stats"]
    Repo["PropertyRepository"]
    Static["/images static files"]
  end
  subgraph Data["Data"]
    JSON[("properties.json")]
    Img[("images/*")]
  end
  List --> Routes
  Detail --> Routes
  Slider --> Static
  Routes --> Repo --> JSON
  Static --> Img
```

## Layers

**Frontend (`web/`)**
- `pages/Home.tsx` and `pages/PropertyPage.tsx` are the two screens. Routing uses `HashRouter`, so the built site works on any static host.
- `api.ts` is the only file that talks to the network. With `VITE_DEMO=1` it reads `data/properties.json` and filters in the browser; otherwise it calls `/api/*`.
- `components/CompareSlider.tsx` clips the site photo over the final render using `clip-path`. It supports pointer drag and keyboard arrows.
- `components/HouseViewer.tsx` renders the 3D view with three.js (lazy-loaded, so the list page stays light). It builds the house from the property's `model` (volumes, floors, roof type) for any construction percentage.
- Styling is Tailwind v4 with theme tokens in `index.css` (paper, ink, safety-orange accent). Fraunces for headings, Hanken Grotesk for text, JetBrains Mono for figures.

**Backend (`server/`)**
- `app.ts` builds the Express app (routes, static images, optional serving of `web/dist`). `index.ts` only starts it.
- `schema.ts` holds the Zod schemas. The JSON file is validated on startup and query strings are validated per request (400 on bad input).
- `repository.ts` is the data access layer. Routes never read files directly, so moving to a database means rewriting this one class.

**Data**
- `server/data/properties.json` is the source of truth. Photos and renders are referenced by relative path.
- `scripts/generate_sample_data.py` draws the sample photos and renders and writes the JSON. Delete it once you have real content.

## Data model (simplified)

```
Property
├─ id, slug, name, type, developer, description
├─ location { city, region, country }
├─ status, progress (0-100), startDate, estimatedCompletion
├─ specs { areaSqm, bedrooms, bathrooms, floors }
├─ sales { units, reserved, priceFrom, priceTo }
├─ costs { currency, budget, spent, forecast, categories[ {name, budget, spent} ] }
├─ milestones[ {title, date, done} ]
├─ photos[ {id, date, stage, caption, url} ]     progress photos over time
└─ renders[ {id, title, url} ]                   estimated final look
```

## Request flow

1. Browser opens `/`. React calls `GET /api/stats` and `GET /api/properties`.
2. A card click navigates to `#/p/:slug`. React calls `GET /api/properties/:slug` and renders photos, renders and costs.
3. Images load straight from `/images/...`. In dev, Vite proxies `/api` and `/images` to port 4000.

## Deployment options

| Option | How |
| --- | --- |
| Static demo | `npm run build:demo`, then host `web/dist-demo` anywhere. The included GitHub Actions workflow publishes it to GitHub Pages. |
| Single server | `npm run build && npm start`. Express serves the API, images and the built site on one port. Works on Render, Fly.io, Railway or a VPS. |
| Split | Host `web/dist` on a CDN and the API elsewhere. Set `VITE_API_URL` when building the web app. |

## Growing it

| Need | Change |
| --- | --- |
| Real database | Reimplement `PropertyRepository` with Postgres (Drizzle or Prisma). Routes and frontend stay as they are. |
| Image storage | Put full URLs in the JSON (S3, Cloudinary) and make `assetUrl()` pass absolute URLs through. |
| Admin and uploads | Add authenticated `POST/PATCH` routes plus a presigned-upload endpoint. |
| Auth | Session or JWT middleware in `app.ts`; keep read endpoints public if you want buyers to browse. |
