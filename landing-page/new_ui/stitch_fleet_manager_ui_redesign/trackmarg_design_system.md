---
name: "TrackMarg — Light Editorial SaaS"
description: "Crisp cool-alabaster and pure-white Light Editorial SaaS design system for TrackMarg Excavator & Fleet Manager (trackmarg.com), pairing Deep Navy (#0F213E) with Highway Orange (#F97316)."
---

## Overview

TrackMarg is a precision operations workspace for managing heavy excavator fleets, active construction sites, operator assignments, and maintenance schedules. Inspired by Linear and Stripe, the interface pairs a crisp cool-alabaster canvas (`#F8FAFC`), pure white elevated cards (`#FFFFFF`), and hairline `1px solid #E2E8F0` borders with TrackMarg's official Deep Navy (`#0F213E`) for headings and active navigation, muted slate (`#64748B`) for secondary metadata, and Highway Orange (`#F97316`) strictly for primary action buttons (`+ Create Site`, `+ Add Machine`, `+ Generate GST Bill`, `Approve`), active highlights, and maintenance alerts.

## Colors

The palette pairs neutral architectural surfaces with Deep Navy typography and disciplined Highway Orange accents. Semantic status hues (emerald for healthy/working, orange/amber for idle/maintenance warning, red for overdue/critical) appear only on status indicators, progress bars, and trend badges.

```yaml
colors:
  canvas: "#F8FAFC"
  on-canvas: "#0F213E"
  surface: "#FFFFFF"
  on-surface: "#0F213E"
  surface-subtle: "#F1F5F9"
  on-surface-subtle: "#38485D"
  border: "#E2E8F0"
  charcoal-slate: "#0F213E"
  on-charcoal-slate: "#FFFFFF"
  muted-slate: "#64748B"
  amber: "#F97316"
  on-amber: "#0F213E"
  amber-hover: "#EA580C"
  on-amber-hover: "#000000"
  amber-tint: "#FFEEDE"
  on-amber-tint: "#472A00"
  emerald: "#10B981"
  on-emerald: "#002113"
  emerald-tint: "#BEFFDB"
  on-emerald-tint: "#005236"
  error: "#B91A24"
  on-error: "#FFFFFF"
  error-tint: "#FFEDEB"
  on-error-tint: "#930013"
```

## Typography

A three-role technical font system: **Jost** gives headings geometric clarity and editorial authority, **Instrument Sans** delivers crisp legibility across dense tables, filters, and card metadata, and **Source Code Pro** anchors machine IDs and telemetry codes. All `₹` currency amounts, `hrs` counters, and `km` metrics must apply `tabular-nums` (`font-variant-numeric: tabular-nums`) so columns and KPIs align cleanly.

```yaml
typography:
  display-lg:
    fontFamily: "Jost"
    fontSize: 36px
    fontWeight: 600
    lineHeight: 42px
    letterSpacing: -0.5px
  display-lg-mobile:
    fontFamily: "Jost"
    fontSize: 28px
    fontWeight: 600
    lineHeight: 34px
    letterSpacing: -0.25px
  headline-lg:
    fontFamily: "Jost"
    fontSize: 24px
    fontWeight: 600
    lineHeight: 30px
    letterSpacing: -0.3px
  headline-md:
    fontFamily: "Jost"
    fontSize: 18px
    fontWeight: 600
    lineHeight: 24px
    letterSpacing: -0.2px
  title-md:
    fontFamily: "Instrument Sans"
    fontSize: 15px
    fontWeight: 600
    lineHeight: 20px
    letterSpacing: -0.1px
  body-md:
    fontFamily: "Instrument Sans"
    fontSize: 14px
    fontWeight: 400
    lineHeight: 20px
    letterSpacing: 0px
  body-sm:
    fontFamily: "Instrument Sans"
    fontSize: 13px
    fontWeight: 400
    lineHeight: 18px
    letterSpacing: 0px
  label-lg:
    fontFamily: "Instrument Sans"
    fontSize: 13px
    fontWeight: 600
    lineHeight: 18px
    letterSpacing: 0px
  label-sm:
    fontFamily: "Instrument Sans"
    fontSize: 11px
    fontWeight: 600
    lineHeight: 14px
    letterSpacing: 0.3px
  mono-sm:
    fontFamily: "Source Code Pro"
    fontSize: 12px
    fontWeight: 500
    lineHeight: 16px
    letterSpacing: 0px
```

## Layout & Spacing

The desktop application shell uses a persistent collapsible left sidebar (`240px` expanded, `68px` collapsed) paired with a fluid main workspace on `#F8FAFC` with `24px` page padding and a `1440px` max content width. Filter toolbars on `Site Analysis` and `My Excavators` are condensed into a single `44px`-tall horizontal bar—Search on the left, compact dropdowns (`Type`, `Status`, `Machine`) in the middle, and a `Date Range` selector pill on the right—keeping vertical header height compact.

```yaml
spacing:
  gutter-xs: 4px
  gutter-sm: 8px
  gutter-md: 12px
  gutter-lg: 16px
  gutter-xl: 24px
  section: 24px
  page-margin: 24px
```

## Elevation & Depth

Hierarchy relies on crisp tonal separation (`#FFFFFF` cards sitting on `#F8FAFC` canvas) framed by `1px solid #E2E8F0` borders and a whisper-soft `shadow-xs` (`0 1px 2px 0 rgba(15, 23, 42, 0.04)`). Avoid heavy drop shadows, `backdrop-blur`, or nested bordered boxes more than two levels deep.

## Shapes

Controlled, modern SaaS radii: `6px` for compact pills, inputs, and status badges; `8px` for primary buttons and dropdown triggers; `12px` for elevated KPI, machine, and site cards; and `9999px` for status dots, avatar circles, and date range selector pills.

```yaml
rounded:
  sm: 6px
  DEFAULT: 8px
  md: 8px
  lg: 12px
  full: 9999px
```

## Motion & Micro-interaction

Interactions feel immediate and tactile like Linear. Cards lift subtly on hover (`hover:-translate-y-0.5` with a `150ms` `ease-out` transition), the sidebar collapses smoothly, and live machine status dots (`Idle` in amber, `Working` in emerald) pulse gently. Data-fetching states use clean shimmer skeleton loaders rather than flashing `₹0` placeholders.

```yaml
motion:
  card-lift:
    duration: 150ms
    delay: 0ms
    timingFunction: ease-out
  sidebar-collapse:
    duration: 200ms
    delay: 0ms
    timingFunction: cubic-bezier(0.2, 0, 0, 1)
  state-change:
    duration: 100ms
    delay: 0ms
    timingFunction: ease-out
```

## Voice & Content Strategy

- **Tone:** Direct, operational, and scannable.
- **Formatting:** Indian Rupee currency (`₹1,42,500`), hours (`250 hrs`, `184.5 hrs`), and distance (`42.8 km`) always use `tabular-nums`.
- **Actions:** Verb-first labels (`+ Create Site`, `+ Add Machine`, `+ Add Operator`, `Log Service`).

## Components

Component implementations live as individual HTML sticker sheet files in
`components/`. Each file contains the canonical, styled HTML components with
`<!-- COMPONENT: name -->` comment markers. Read each file before use.

- **Badge** → `@components/badge.html` — `badge-numeric`, `badge-dot`
- **Button** → `@components/button.html` — `button-primary`, `button-icon`, `button-with-icon`
- **Card** → `@components/card.html` — `card-elevated`, `card-action`, `card-interactive`, `card-interactive-2`
- **Table** → `@components/table.html` — `table-standard`, `table-interactive`, `table-selectable`
