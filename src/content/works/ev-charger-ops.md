---
title: Gridwatch — EV Network Operations
banner: /works/ev-charger-ops/cover.webp
year: 2026
role: Full-Stack Infrastructure Engineering
tags: [Next.js, NestJS, PostgreSQL, TypeORM, Leaflet]
link: https://ev-charger-operations-platform-gijy.vercel.app/
github: https://github.com/SiddSynth/EV-Charger-Operations-Platform
---

> **Keep the network moving.** A map-first EV charging operations platform connecting spatial discovery, charger asset management, and maintenance fault triage through a Next.js, NestJS, and PostgreSQL stack.

## The idea

Operating a distributed EV charging network is mostly a triage problem: finding which units are offline or under maintenance, seeing whether a whole station is down or just one connector, and connecting fault reports directly to the unit that needs dispatch.

Gridwatch brings geographic map exploration, station grouping, maintenance queues, and capacity analytics into one full-stack operations workspace backed by PostgreSQL.

## What I built

- **Network — The Living Map (`/`):** Plots **`855` registered chargers** (`843 Online`, `8 Offline`, `4 Maintenance`, **`26,076.1 kW`** installed rated capacity) using Leaflet and Supercluster spatial clustering with color-plus-shape status markers, multi-facet filters, and a **Contextual Asset Inspector** for inspecting unit specs, toggling status, or reporting faults.
- **Assets Directory (`/chargers`, `/stations`):** Switch between individual searchable charger records (`855` units) and **`499` grouped physical charging stations** aggregated by composite location key (`stationName + city + state + operator + rounded coordinates`) so distinct sites sharing a name never collapse together.
- **Maintenance Response Queue (`/maintenance`):** Prioritized split view (`Open Queue` vs. `Resolved`) linking maintenance tickets (`High`, `Medium`, `Low`) directly to chargers via TypeORM Many-to-One relations. Resolving a ticket closes the ticket without blindly flipping the charger online until an operator verifies it.
- **Performance Intelligence (`/analytics`):** Breaks down point-in-time recorded availability, installed rated power (`kW`), state and operator shares, connector inventory, and unresolved ticket concentrations—with clickable rows that filter the live Network map.

## How it works

1. **Frontend (`ev-charger-dashboard`):** Next.js 16 (App Router), React 19, TypeScript, Tailwind CSS v4, Leaflet, and Supercluster. Validates coordinates (`[-90, 90]`, `[-180, 180]`, rejecting `0, 0` / `NaN`) and polls the API every 5 seconds with an in-flight lock, `AbortController`, tab-visibility pausing, and stale-connection indicators.
2. **Backend (`ev-charger-api`):** Modular NestJS 11 REST API with TypeORM and PostgreSQL (`chargers`, `maintenance_tickets`, and `users` entities seeded from `Indian_EV_Stations_Simplified.csv`).
3. **Demo Sandbox vs. Authenticated Operations:** Visitors enter immediately in **Demo Sandbox** mode powered by real `GET` database reads, while any status updates or ticket edits are simulated locally in `sessionStorage`. Signed-in operators authenticate via `POST /auth/login` (salted `scrypt` password verification and HMAC-SHA256 Bearer tokens) with server-enforced `Admin` and `Employee` guards.

## Key features

- Interactive Leaflet + Supercluster map with accessible List view fallback and contextual Asset Inspector.
- Composite-key physical station grouping across `855` chargers and `499` station locations.
- End-to-end maintenance ticket lifecycle (`MT-` IDs) tied relationally to specific charger units.
- Network performance breakdowns distinguishing installed nameplate capacity (`kW`) from energy delivered (`kWh`).
- 5-second refresh loop with stale-data detection and clean abort/focus handling.

## A closer look

![Gridwatch network map and selected charger Asset Inspector](/works/ev-charger-ops/cover.webp)

*Network operations view with charger `CH-3356` selected in the contextual Asset Inspector (`60 kW`, `CCS (Type 2)`, operational controls, and ticket history).*

![India-wide spatial clustering across 855 chargers](/works/ev-charger-ops/network-clusters.webp)

*Supercluster geographic overview across `855` registered chargers with cluster status rings highlighting offline and maintenance units.*

![Infrastructure Assets directory](/works/ev-charger-ops/assets-directory.webp)

*Infrastructure Assets directory supporting multi-filter search across `855` individual chargers and `499` grouped physical stations.*

![Maintenance Response Queue](/works/ev-charger-ops/maintenance-queue.webp)

*Maintenance Response Queue linking prioritized fault tickets (`MT-009`, `MT-012`, `MT-013`, `MT-011`) to map jump links and resolution controls.*

![Network Performance and Infrastructure Intelligence](/works/ev-charger-ops/infrastructure-analytics.webp)

*Performance Intelligence breaking down recorded availability (`99% online`), `26,076.1 kW` installed capacity, state density, and operator share.*

## Engineering decisions

- **Composite Station Key Over Name-Only Grouping:** Several operators name multiple sites identically (e.g., hotel or dealer chains). Grouping stations by normalized name, city, state, operator, and rounded coordinates prevents unrelated physical chargers from merging on `/stations`.
- **Safe Ticket Resolution Semantics:** Closing a maintenance ticket (`PUT /maintenance/:id/resolve`) leaves the charger's status untouched so operators must explicitly verify and restore `Online` status separately.

## Current scope and limitations

- **Database Records vs. Live Hardware Telemetry:** The `855` chargers come from a seeded PostgreSQL dataset (`Indian_EV_Stations_Simplified.csv`) and database-backed status updates; Gridwatch is not connected to physical charging stations or live OCPP electrical telemetry.
- **Demo Sandbox Isolation:** Unauthenticated visitors can test status changes and maintenance tickets safely inside a `sessionStorage` Demo Sandbox without modifying the shared PostgreSQL database.
- **In-Memory Rate Limiting:** `RateLimitGuard` uses per-instance counters (suitable for single-instance demos, whereas multi-instance production deployments would back rate limits with Redis).
