---
title: EV Charger Operations Platform
year: 2026
role: Full-Stack Engineering
tags: [Next.js, React, TypeScript, NestJS, PostgreSQL, TypeORM, REST APIs]
link: https://ev-charger-operations-platform-gijy.vercel.app/
github: https://github.com/SiddSynth/EV-Charger-Operations-Platform
---

> **Making charging infrastructure easier to monitor and maintain.** A full-stack operations console tracking charger status, station availability, and maintenance tickets.

## The Problem

Operating a distributed EV charging network requires visibility into which units are online, offline, or under maintenance, how availability varies across stations, and which high-priority faults need immediate dispatch.

## My Approach

Build a clean separation between a Next.js operations dashboard and a modular NestJS REST API backed by PostgreSQL and TypeORM, seeded with Indian EV charging station data so filtering, capacity aggregation, and maintenance ticketing work against realistic relational schemas.

## What I Built & Key Features

- **Operations Dashboard & Near-Real-Time Polling:** Tracks online, offline, and maintenance charger counts with 5-second HTTP polling updates.
- **Chargers Directory & Stations View:** Filters units by state, city, and operator while dynamically computing per-station availability rates and cumulative kW capacity.
- **Maintenance Ticketing:** Many-to-One relational mapping linking prioritized tickets (`High`, `Medium`, `Low`) directly to specific chargers.
- **Mock Role-Based Views:** Client-side simulated role views separating Admin management screens from Employee operations views.

## Technical Architecture

- **Frontend:** Next.js 15 (App Router), React, TypeScript, and Tailwind CSS.
- **Backend & Database:** NestJS REST APIs (`ev-charger-api`), TypeORM, and PostgreSQL (`ev_charger_db`) with CSV seeding.

## Limitations & Lessons Learned

- **Prototype Auth Note:** Role switching in this prototype uses mock client-side role simulation—it is not production-grade authentication or authorization (which would require signed server-side sessions, JWT/RBAC guards, and proper secret management).
- Modeling Many-to-One maintenance tickets with TypeORM reinforced how quickly query performance benefits from clean indexing on status and station keys.
