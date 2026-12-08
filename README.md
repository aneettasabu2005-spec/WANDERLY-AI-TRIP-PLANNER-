# Wanderly — AI Travel Planner

A complete, full-stack travel planning studio: describe a trip and Wanderly builds a day-by-day itinerary with attractions, food, budgets, transport, packing lists and maps — then saves it to a personal travel journal.

Designed as a premium travel product: deep navy, sky and teal palette, glassmorphism, local travel photography, soft gradients and motion that stays out of the way.

---

## Highlights

- **AI trip planner** — origin, destination, dates, travellers, budget, travel style and interests become a structured itinerary (max 14 days).
- **Deterministic intelligence built in** — works with no API key. Optional OpenAI-compatible provider can refine the output.
- **Complete itineraries** — timed daily schedule, attractions, activities, local food, transport, estimated expenses and practical tips.
- **Saved trips** — edit details, open the full itinerary, delete, print, and revisit past journeys.
- **Budget dashboard** — category breakdown, spend-by-day chart and a clear view against your target budget.
- **Destination library** — 18 curated destinations with attractions, coordinates, local dishes, costs and travel notes.
- **Live weather** — Open-Meteo forecast for each destination, proxied and cached by the server.
- **Interactive maps** — Leaflet maps with numbered stops and route previews.
- **Accounts** — secure registration, sign-in, profile details, travel preferences and password updates.
- **Responsive, accessible UI** — mobile-first layouts, keyboard-friendly dialogs, reduced-motion support.

---

## Tech stack

| Layer | Choice |
| --- | --- |
| Frontend | React 18, TypeScript, Vite, Tailwind CSS |
| Routing | React Router 6 |
| Charts | Recharts |
| Maps | Leaflet + react-leaflet, CARTO Voyager tiles |
| Icons | lucide-react |
| Backend | Node.js, Express |
| Auth | bcryptjs + JWT (7-day sessions) |
| Persistence | JSON file store (`data/db.json`) |
| Weather / geocoding | Open-Meteo (server-side proxy + cache) |

The frontend talks to the API through Vite's `/api` proxy in development. In production Express serves the built client and the API from one origin.

---

## Quick start

**Requirements:** Node.js 18+ and npm.

```bash
# 1. Install server and client dependencies
npm run install:all

# 2. Create your environment file (optional for local development)
copy .env.example .env        # Windows
# cp .env.example .env        # macOS / Linux

# 3. Run the API and Vite dev server together
npm run dev
```

- App: <http://localhost:5173>
- API: <http://localhost:5000>
- Health check: <http://localhost:5000/api/health>

### Demo account



A demo account is seeded automatically when running the project locally for the first time.
You can also use the "Use the demo account" button
on the sign-in page to explore the application.

Note: Demo credentials are intended for local testing only.

The sign-in page also has a **Use the demo account** button that fills these credentials.

### Production build

```bash
npm run build     # type-check + build the client into client/dist
npm run start     # serve API + built client from Express on PORT (default 5000)
```

---

## Environment variables

Copy `.env.example` to `.env`. All values are optional locally.

| Variable | Purpose | Default |
| --- | --- | --- |
| `PORT` | API / production server port | `5000` |
| `JWT_SECRET` | Secret used to sign session tokens | development fallback (set in production) |
| `CLIENT_URL` | Allowed frontend origin for CORS | `http://localhost:5173` |
| `OPENAI_API_KEY` | Optional AI provider key | empty → built-in planner |
| `AI_BASE_URL` | OpenAI-compatible base URL | `https://api.openai.com/v1` |
| `AI_MODEL` | Chat model name | `gpt-4o-mini` |

**AI is optional.** Without `OPENAI_API_KEY`, Wanderly uses its own deterministic planning engine (destinations, pacing, budget rules, packing and local guidance). If a provider is configured but unavailable, the server falls back to the built-in planner rather than failing the request.

> Never commit `.env`. It is ignored by Git along with `data/db.json`.

---

## Project structure

```
.
├── client/
│   ├── public/images/destinations/   # Local travel photography
│   ├── src/
│   │   ├── components/               # Header, Footer, cards, maps, modals, weather…
│   │   ├── context/                  # Auth + toast providers
│   │   ├── lib/                      # API client, constants, formatting helpers
│   │   ├── pages/                    # Home, Auth, Planner, Preview/Trip, Trips, Explore, Budget, Profile, 404
│   │   ├── App.tsx                   # Routes
│   │   ├── index.css                 # Design system (glass, type, buttons, Leaflet, print)
│   │   └── types.ts                  # Shared TypeScript contracts
│   └── vite.config.ts                # Dev proxy to the API
├── server/
│   ├── index.js                      # Express app, routes, static serving, demo seeding
│   ├── auth.js                       # JWT, password hashing, auth middleware
│   ├── store.js                      # JSON persistence and public response shapes
│   ├── destinations.js               # Curated destination catalog
│   ├── planner.js                    # Built-in itinerary, budget, food & packing engine
│   ├── ai.js                         # Optional OpenAI-compatible provider + normalization
│   └── external.js                   # Open-Meteo weather/geocoding with caching
├── data/                             # Runtime JSON database (gitignored)
├── .env.example
└── package.json                      # Root scripts
```

---

## How the planner works

1. The client validates the essentials (destination, dates, ≤ 14 days, travellers, budget).
2. `POST /api/ai/generate` normalizes input and either asks the configured AI provider or runs the deterministic planner.
3. The result is a typed `ItineraryPlan`: overview, days with timed moments, attractions, food picks, transport, category budget, packing list, phrases and tips.
4. Drafts are held in `sessionStorage` under `wanderly_preview_plan`, so guests can preview a plan. Signing in is required to save it.
5. Saving creates a trip in `data/db.json`; the budget page and maps are generated from the same plan.

Dates in the past are moved forward automatically, and long trips are capped at 14 days.

---

## API overview

| Method | Endpoint | Description |
| --- | --- | --- |
| `GET` | `/api/health` | Service status, AI mode, destination count |
| `GET` | `/api/ai/status` | Whether an external AI provider is active |
| `POST` | `/api/auth/register` | Create an account |
| `POST` | `/api/auth/login` | Sign in, returns a JWT |
| `GET` | `/api/auth/me` | Current user profile |
| `PUT` | `/api/auth/profile` | Update name, home city, preferences |
| `PUT` | `/api/auth/password` | Change password |
| `GET` | `/api/destinations` | Destination summaries (`?q=` search) |
| `GET` | `/api/destinations/:slug` | Full destination detail |
| `POST` | `/api/ai/generate` | Generate an itinerary (optional auth) |
| `GET` | `/api/weather?lat=&lng=` | Cached live forecast |
| `GET` | `/api/geocode?q=` | Place lookup |
| `GET` | `/api/trips` | Current user's trips |
| `POST` | `/api/trips` | Save a generated plan |
| `GET` | `/api/trips/:id` | Full saved trip |
| `PUT` | `/api/trips/:id` | Edit trip details |
| `DELETE` | `/api/trips/:id` | Delete a trip |

All `/api/trips` and profile routes require `Authorization: Bearer <token>`. Auth and AI endpoints are rate-limited.

---

## Data & privacy notes

- Accounts, password hashes and trips live in `data/db.json`. The file is created on first run and is intentionally gitignored.
- Passwords are hashed with bcrypt; sessions are signed JWTs with a 7-day expiry.
- The demo account is local seed data only. This project is a self-contained showcase, not a production auth service — use a strong `JWT_SECRET` and real database before deploying for public use.
- Weather data comes from Open-Meteo; map tiles come from CARTO/OpenStreetMap. Attribution is shown on the map.
- Prices in itineraries are considered estimates in USD, not live quotes.

---

## Design notes

- **Type:** Fraunces display serif paired with Plus Jakarta Sans for UI text.
- **Palette:** navy `#071b2e`, sky `#06bdf1`, teal `#0bc4ae`, warm sand accents, white surfaces.
- **Surfaces:** soft gradients, 1px navy borders, generous radii, frosted glass over photography.
- **Motion:** reveal-on-scroll, staggered cards, slow image zoom, a generating overlay, and `prefers-reduced-motion` support.
- **Print:** itinerary pages include dedicated print styles.

---

## Scripts

| Script | What it does |
| --- | --- |
| `npm run dev` | API (`node --watch`) + Vite dev server together |
| `npm run dev:server` | API only |
| `npm run dev:client` | Vite client only |
| `npm run build` | Type-check and build the client |
| `npm run start` | Serve API and built client |
| `npm run install:all` | Install root and client dependencies |

---

Built with care for people who travel to feel something. ✈
