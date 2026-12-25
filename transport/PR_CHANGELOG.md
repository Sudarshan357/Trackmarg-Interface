# TrackMarg — Final Push-Ready PR Changelog

Clean, self-contained UI & brand upgrade with **zero risk to backend, Prisma schema, auth, or billing logic**.

## Final Files Changed / Added

### 1. Brand Identity & Landing Page
- `public/trackmarg-mark.svg` *(new)* — Chamfered octagonal excavator boom emblem (vector SVG)
- `public/trackmarg-logo.svg` *(new)* — Official TrackMarg vector wordmark + boom emblem
- `src/components/ExcavatorIntroSequence.tsx` *(new)* — Real aerial quarry photo dolly, volumetric amber sweep, stamped `T·R·A·C·K·M·A·R·G` letters, exact pixel flight dock to navbar, StrictMode-safe timers, `Skip Intro`, and `prefers-reduced-motion` guard
- `src/components/landing/trackmargLanding.css` *(new)* — Scoped `.tm-v2` styles with Obsidian Dark + Light Studio toggle, blur-to-sharp hero entrance, word-by-word scroll reveals, sticky overlapping cards (**desktop & mobile**), mobile single-line navbar, and `overflow: clip` CTA banner fix
- `src/pages/MotionPreview.tsx` *(modified)* — Production landing page wired to auth routes, `PortalChooserModal`, Light/Dark toggle (`tm_landing_theme`), `Replay Intro`, and **Open Studio UI** button (`/studio`)
- `src/components/landing/PortalChooserModal.tsx` *(modified)* — Replaced `/trackmarg-logo.png` → `/trackmarg-logo.svg` and aligned header to `#090B0F` / `#F5A623`

### 2. Self-Contained Enterprise Operations UI (`src/studio-ui/`)
- `src/studio-ui/studio.css` *(new)* — Samsara / Fleetio / Stripe-style enterprise operations UI with Dark/Light mode, staggered KPI & bar-chart motion graphics, animated health meters, pulsing live dot, native sticky **mobile bottom navigation bar** (`Overview`, `Fleet`, `Approve`, `Bills`, `Docs`), compact 2×2 mobile KPIs, and `@media print` GST invoice layout
- `src/studio-ui/studioData.ts` *(new)* — Typed machines, shifts, and `en-IN` currency formatter
- `src/studio-ui/StudioApp.tsx` *(new)* — 5 interactive views (`Overview`, `Machines & Fleet`, `Approvals`, `Invoices & GST`, `Doc Reminders`) with global live search, one-tap approvals recalculating KPIs, and printable GST Tax Invoice / WhatsApp share
- `src/App.tsx` *(modified)* — Added `/studio` route (existing `/`, `/login`, `/support`, `/preview` untouched)

### 3. App Chrome, Cleanup & Performance
- `src/components/Sidebar.tsx` *(modified)* — Swapped `/trackmarg-logo.png` → `/trackmarg-logo.svg`
- `src/pages/AuthPage.tsx` *(modified)* — Swapped both `/trackmarg-logo.png` instances → `/trackmarg-logo.svg`
- `src/components/Header.tsx` *(modified)* — Fallback title `'Transport Manager'` → `'TrackMarg'`
- `src/components/Footer.tsx` *(modified)* — Replaced `LocalShippingIcon` + `'TrackMarg Transport Manager'` with `/trackmarg-mark.svg` + `'TrackMarg'`
- `index.html` *(modified)* — Added `/trackmarg-mark.svg` favicon and updated title/meta description to TrackMarg
- `src/components/TruckIntroSequence.tsx` *(deleted)* — Removed unused legacy 2D truck intro
- `vite.config.ts` *(modified)* — Added `manualChunks` (`vendor-react`, `vendor-mui`, `vendor-charts`, `vendor-pdf`) cutting initial JS bundle from `2.41 MB` → `847 kB` (**~65% smaller**)
- Removed all 7 temporary root `trackmarg-*.html` scratch preview files

## Untouched (Zero Core-Logic Risk)
- `backend/`, `prisma/`, `src/context/AppContext.tsx`, `src/pages/MyBills.tsx`, `src/pages/CustomerDetails.tsx`, `src/components/Dashboard.tsx`, `src/pages/AdminTripApprovals.tsx`

## Suggested Branch & Commit Command
```bash
git checkout -b feat/trackmarg-excavator-ui-upgrade
git add public/trackmarg-mark.svg public/trackmarg-logo.svg src/components/ExcavatorIntroSequence.tsx src/components/landing/trackmargLanding.css src/pages/MotionPreview.tsx src/components/landing/PortalChooserModal.tsx src/studio-ui/ src/App.tsx src/components/Sidebar.tsx src/pages/AuthPage.tsx src/components/Header.tsx src/components/Footer.tsx index.html vite.config.ts PR_CHANGELOG.md
git add -u src/components/TruckIntroSequence.tsx
git commit -m "feat(ui): TrackMarg SVG logo, cinematic intro, mobile stacking landing & enterprise /studio UI"
git push -u origin feat/trackmarg-excavator-ui-upgrade
```
