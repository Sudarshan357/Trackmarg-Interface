# TrackMarg

This repo holds the two apps that make up the TrackMarg website.

| Folder | App | Live at |
|---|---|---|
| `/` (repo root) | **Hub**: home page and the "Choose your system" screens (React + Vite + Tailwind) | trackmarg.in |
| `landing-page/` | **Landing page**: the platform overview (Transport Platform, Excavator Platform, AI Assistant, How It Works). It's built into the hub site by `npm run build`. The folder also holds the full transport app code (React + MUI frontend, Express + Prisma backend), see [`landing-page/CLAUDE.md`](landing-page/CLAUDE.md) | trackmarg.in/landing-page |

## How the site flows

1. Hub home → **Get Started** → platform overview at trackmarg.in/landing-page
2. Overview → **Sign In** → hub `/login`; **Launch App** → hub `/get-started`
3. Chooser → **Transport Management** → transport.trackmarg.in, **Excavator Management** → excavator.trackmarg.in
4. **Ledger+** and **Ledger Pro** → "Under development" page

The apps find each other through env settings. Production uses the live domains (set in `render.yaml`); local dev uses the committed `.env.development` files:

| App | Setting | Production | Local |
|---|---|---|---|
| Hub | `VITE_TRANSPORT_APP_URL` (Get Started) | `/landing-page` (same site) | http://localhost:5176 |
| Transport | `VITE_TRACKMARG_URL` (Sign In / Launch App) | https://trackmarg.in | http://localhost:5173 |

## Run locally

```bash
npm run install:all   # installs the hub and landing-page/ dependencies
npm run dev:all       # hub on http://localhost:5173, overview on http://localhost:5176
```

Open http://localhost:5173. The transport app's API and database are only needed to log in. Their setup is in `landing-page/.env.example` and `landing-page/CLAUDE.md`.

## Checks

| | Hub (root) | Landing page / transport app (`cd landing-page`) |
|---|---|---|
| Lint | `npm run lint` | `npm run lint` |
| Build | `npm run build` (hub + overview into `dist/`) | `npm run build && npm run build:backend` |
| Test | — | `npm test` (needs Postgres) |

GitHub Actions runs all of these on every push and pull request (`.github/workflows/ci.yml`).

## Deployment (Render)

`render.yaml` at the repo root is a Render Blueprint that defines both apps:

- **`shivam-transport`**: web service built from `landing-page/`
- **`trackmarg-hub`**: static site built from the repo root

Both use `autoDeployTrigger: checksPass`. A push to `main` deploys automatically once the CI checks pass, and a failing push is never deployed.

**One-time setup in Render:**

- **New setup:** New → Blueprint → pick this repo. Render creates both services. Then fill in the secret env vars marked `sync: false` (DATABASE_URL, DIRECT_URL, SENDGRID_API_KEY, SENDER_EMAIL, SUPPORT_ACCESS_PASSWORD).
- **Existing `shivam-transport` service:** in its Settings, point the repository at this repo, set **Root Directory** to `landing-page`, and set **Auto-Deploy** to "After CI checks pass". Its env vars stay as they are.

`.github/workflows/keep-alive.yml` pings the transport API every 5 minutes so the Render service doesn't go to sleep.
