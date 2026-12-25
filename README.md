# TrackMarg

This repo holds two apps that make up the TrackMarg site:

| Folder | App | Live at | Local dev |
|---|---|---|---|
| `/` (root) | TrackMarg hub: home page and the "Choose your system" screens | trackmarg.in | `npm install && npx vite --port 5173` |
| `transport/` | TrackMarg Transport: platform overview landing + the transport app itself (its own frontend, backend and Prisma schema; see `transport/CLAUDE.md`) | transport.trackmarg.in | `cd transport && npm install && npx vite --port 5176` |

**Flow:** hub home → **Get Started** → platform overview (`transport/` landing) → **Sign In** / **Launch App** → hub chooser (`/login`, `/get-started`) → Transport / Excavator open their live sites; Ledger+ and Ledger Pro show an "Under development" page.

The two apps find each other through env settings (defaults are the live domains):

- hub: `VITE_TRANSPORT_APP_URL` — where Get Started goes (local: `http://localhost:5176`)
- transport: `VITE_TRACKMARG_URL` — where Sign In / Launch App go (local: `http://localhost:5173`)

For local work put those in a `.env.development.local` in each app (git ignores it).

---

# React + TypeScript + Vite

This template provides a minimal setup to get React working in Vite with HMR and some Oxlint rules.

Currently, two official plugins are available:

- [@vitejs/plugin-react](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react) uses [Oxc](https://oxc.rs)
- [@vitejs/plugin-react-swc](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react-swc) uses [SWC](https://swc.rs/)

## React Compiler

The React Compiler is not enabled on this template because of its impact on dev & build performances. To add it, see [this documentation](https://react.dev/learn/react-compiler/installation).

## Expanding the Oxlint configuration

If you are developing a production application, we recommend enabling type-aware lint rules by installing `oxlint-tsgolint` and editing `.oxlintrc.json`:

```json
{
  "$schema": "./node_modules/oxlint/configuration_schema.json",
  "plugins": ["react", "typescript", "oxc"],
  "options": {
    "typeAware": true
  },
  "rules": {
    "react/rules-of-hooks": "error",
    "react/only-export-components": ["warn", { "allowConstantExport": true }]
  }
}
```

See the [Oxlint rules documentation](https://oxc.rs/docs/guide/usage/linter/rules) for the full list of rules and categories.
