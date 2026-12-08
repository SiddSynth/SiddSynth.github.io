---
title: QueryMate — The Discovery Canvas
banner: /works/querymate-ai/cover.webp
year: 2026
role: Natural-Language BI / Full-Stack Data Science
tags: [NL-to-SQL, Next.js, SQLite, RFM, Random Forest]
link: https://querymate-ai-business-intelligence.vercel.app/
github: https://github.com/SiddSynth/querymate-ai-business-intelligence
---

> **One question leads to another.** An interactive business intelligence workspace built on the Olist Brazilian E-Commerce dataset (`104,397` sales items · `90,900` orders · `87,929` unique customers).

## The idea

QueryMate started as a set of four Jupyter notebooks exploring Brazilian e-commerce sales, RFM customer cohorts, and monthly revenue modeling. Notebooks are great for a static report, but real exploration rarely stops after the first chart—every answer immediately triggers a follow-up question.

I wanted to turn those static notebooks into a live workspace where natural-language questions execute against a real SQLite database and branch visually into connected follow-up investigations.

## What I built

- **Explore — The Discovery Canvas:** Ask a plain-English question (or pick a starter prompt) to create an investigation card on an interactive tidy-tree canvas. Click suggested follow-ups, chart bars, time points, or table cells to branch scoped child investigations while keeping your earlier trail intact.
- **Result Inspector & Query Anatomy:** Open any node to switch across `Visualization`, `Data` (sortable tables + CSV export), `SQL` (inspect, edit, and run read-only queries as updates or new branches), and `Insight`, or expand `Query Anatomy` to trace translation, SQL guardrails, execution time, and self-repair attempts.
- **Market Overview:** Summarizes `R$ 10,725,718.58` cumulative historical revenue (`2016-09-04` to `2018-09-03`), `90,900` distinct orders, `R$ 117.99` average order value, top product categories, and ranked comparisons across all `27` Brazilian states.
- **Customers — The Segment Galaxy & Forecast — The Time Horizon:** Area-proportional RFM cohort bubbles across `87,929` customers paired with an interactive historical backtest of a 300-tree Random Forest revenue model.

## How it works

1. **Embedded Read-Only SQLite (`sql.js` WASM):** Next.js serverless routes load `db/querymate.db` in memory via `sql.js` WebAssembly with indexed customer keys for fast cross-table joins.
2. **NL-to-SQL + SQL Guardrails (`src/lib/sql-guard.ts`):** When a Gemini API key is active, `@google/genai` translates natural language against the schema with automatic 1-step SQL self-repair on execution errors. Before anything touches SQLite, `sql-guard.ts` enforces single-statement `SELECT`/`WITH` execution, blocks DDL/DML/admin keywords, checks quote balance, and caps output at `200` rows.
3. **Demo Mode + Live SQLite Fallback:** Without a Gemini key, parameterized deterministic templates (`demo-templates.ts`) and direct read-only SQL edits still execute live queries against `db/querymate.db`.

## Key features

- Branching **Discovery Canvas** (`Canvas` tidy-tree view + accessible `List` view) with zoom controls and 1-click follow-up branching.
- Live read-only SQLite execution, automatic 1-step SQL self-repair, and interactive CSV export.
- **RFM Customer Segmentation** grouping `87,929` customers into *At Risk*, *Others*, *Loyal Customers*, *Champions*, and *New Customers*, distinguishing observed cohort metrics from retention recommendations.
- **Random Forest Revenue Forecast Evaluation** contrasting observed monthly revenue against held-out predictions and inspecting all 9 feature importances (`lag_2`, `customers`, `orders`, `rolling_mean_3`, `lag_1`, etc.).

## A closer look

![QueryMate — The Discovery Canvas with connected investigation branch](/works/querymate-ai/cover.webp)

*The Discovery Canvas: a root category query branching into a monthly trend investigation for `bed_bath_table`, with the Result Inspector open on the right.*

![SQL Inspector and live read-only SQLite editor](/works/querymate-ai/sql-inspector.webp)

*Result Inspector (`SQL` tab): inspect the generated SQLite query or edit and run it directly as a new branch under `sql-guard.ts` validation.*

![Market Overview across 22 months, 72 categories, and 27 Brazilian states](/works/querymate-ai/market-overview.webp)

*Market Overview: 22-month revenue trajectory (`R$ 10.73M` cumulative), top categories, and state-level revenue share.*

![The Segment Galaxy RFM customer cohort explorer](/works/querymate-ai/segment-galaxy.webp)

*The Segment Galaxy: proportional cohort visualization across `87,929` Olist customers with observed RFM stats and Canvas jump links.*

![The Time Horizon Random Forest held-out revenue forecast evaluation](/works/querymate-ai/revenue-forecast.webp)

*The Time Horizon: chronological 80/20 Random Forest backtest comparing solid observed revenue against dashed held-out predictions and feature importances.*

## Engineering decisions

- **Bundling `sql.js` + Snapshot DB:** Tracing `querymate.db` and `sql-wasm.wasm` directly into Vercel API routes avoided external database cold starts and kept every demo branch backed by real SQL queries.
- **Transparent Forecast Residual Reporting:** Rather than hiding an incomplete final month, *The Time Horizon* contrasts complete-month test MAE (`R$ 39,021.40` across May–Aug 2018) with the 5-month MAE (`R$ 123,761.21`, `R² 0.444`) caused by the dataset ending on September 3, 2018 (`R$ 166.46` observed).

## Current scope and limitations

- **Historical Archive Only:** The embedded Olist dataset covers September 4, 2016 through September 3, 2018; it does not reflect live e-commerce traffic.
- **Held-Out Backtest, Not Future Revenue Prediction:** *Forecast* evaluates chronological held-out months (`May–Sep 2018`) from the Random Forest model—it is a historical model evaluation rather than a live forward projection.
- **Free-Form NL-to-SQL Availability:** Starter questions, scoped chart/table branches, and direct SQL queries run live against SQLite without credentials; arbitrary free-form English questions require `GOOGLE_API_KEY` (either server-side or entered temporarily in the header drawer).
