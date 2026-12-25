# TrackMarg

This repo holds the two apps that make up the TrackMarg website.

| Folder | App | Live at |
|---|---|---|
| `/` (repo root) | **Hub**: home page and the "Choose your system" screens (React + Vite + Tailwind) | trackmarg.in |
| `transport/` → overview | The platform overview page, built from `transport/` into the hub site by `npm run build` | trackmarg.in/transport |
| `transport/` | **Transport app**: platform overview landing page plus the full transport app (React + MUI frontend, Express + Prisma backend). See [`transport/CLAUDE.md`](transport/CLAUDE.md) | transport.trackmarg.in |

## How the site flows

1. Hub home → **Get Started** → platform overview at trackmarg.in/transport
2. Overview → **Sign In** → hub `/login`; **Launch App** → hub `/get-started`
3. Chooser → **Transport Management** → transport.trackmarg.in, **Excavator Management** → excavator.trackmarg.in
4. **Ledger+** and **Ledger Pro** → "Under development" page

The apps find each other through env settings. Production uses the live domains (set in `render.yaml`); local dev uses the committed `.env.development` files:

| App | Setting | Production | Local |
|---|---|---|---|
| Hub | `VITE_TRANSPORT_APP_URL` (Get Started) | `/transport` (same site) | http://localhost:5176 |
| Transport | `VITE_TRACKMARG_URL` (Sign In / Launch App) | https://trackmarg.in | http://localhost:5173 |

## Run locally

```bash
npm run install:all   # installs the hub and transport/ dependencies
npm run dev:all       # hub on http://localhost:5173, overview on http://localhost:5176
```

Open http://localhost:5173. The transport app's API and database are only needed to log in. Their setup is in `transport/.env.example` and `transport/CLAUDE.md`.

## Checks

| | Hub (root) | Transport (`cd transport`) |
|---|---|---|
| Lint | `npm run lint` | `npm run lint` |
| Build | `npm run build` (hub + overview into `dist/`) | `npm run build && npm run build:backend` |
| Test | — | `npm test` (needs Postgres) |

GitHub Actions runs all of these on every push and pull request (`.github/workflows/ci.yml`).

## Deployment (Render)

`render.yaml` at the repo root is a Render Blueprint that defines both apps:

- **`shivam-transport`**: web service built from `transport/`
- **`trackmarg-hub`**: static site built from the repo root

Both use `autoDeployTrigger: checksPass`. A push to `main` deploys automatically once the CI checks pass, and a failing push is never deployed.

**One-time setup in Render:**

- **New setup:** New → Blueprint → pick this repo. Render creates both services. Then fill in the secret env vars marked `sync: false` (DATABASE_URL, DIRECT_URL, SENDGRID_API_KEY, SENDER_EMAIL, SUPPORT_ACCESS_PASSWORD).
- **Existing `shivam-transport` service:** in its Settings, point the repository at this repo, set **Root Directory** to `transport`, and set **Auto-Deploy** to "After CI checks pass". Its env vars stay as they are.

`.github/workflows/keep-alive.yml` pings the transport API every 5 minutes so the Render service doesn't go to sleep.
