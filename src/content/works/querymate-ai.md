---
title: QueryMate AI
banner: /works/querymate-ai/banner.png
year: 2026
role: AI-Powered Business Intelligence
tags: [Next.js, TypeScript, Gemini, SQLite, Python, Pandas, Scikit-learn]
link: https://querymate-ai-business-intelligence.vercel.app/
github: https://github.com/SiddSynth/querymate-ai-business-intelligence
---

> **What if asking your database a question was as easy as having a conversation?** Built on the Olist Brazilian E-Commerce dataset (`104,397` sales items · `90,900` orders · `87,929` unique customers).

## The Problem

Non-technical teams often wait on analysts for routine SQL queries, while standard LLM chat interfaces tend to hallucinate numbers when they aren't grounded directly in a live database.

## My Approach

Combine a pre-computed exploratory analytics, RFM segmentation, and Random Forest forecasting suite in Python with a live Next.js natural-language-to-SQL engine that executes strict read-only queries against an embedded SQLite database (`sql.js` WebAssembly).

## What I Built & Key Features

- **Ask QueryMate AI:** Translates plain-English questions into read-only SQLite SQL via Google Gemini (`@google/genai`), includes SQL safety guardrails and 1-step self-repair, and renders sortable tables, CSV exports, auto-detected charts, and grounded executive takeaways.
- **Executive EDA Overview:** Summarizes `R$ 10.73M` total revenue, `90,900` orders, `87,929` customers, and `R$ 117.99` average order value alongside 22-month revenue trends and top categories.
- **RFM Customer Segmentation:** Classifies all `87,929` customers into *Champions*, *Loyal Customers*, *New Customers*, *At Risk*, and *Others*.
- **Revenue Forecasting:** 300-tree Random Forest Regressor trained on lag, rolling-mean, and calendar features with feature importance analysis.

![Top Product Categories](/works/querymate-ai/top_categories.png)

![Customer RFM Segmentation](/works/querymate-ai/customer_segments.png)

![Monthly Revenue Forecasting](/works/querymate-ai/actual_vs_predicted.png)

![Forecast Feature Importance](/works/querymate-ai/feature_importance.png)

## Technical Architecture

- **Web & Serverless API:** Next.js 15 (App Router), React 19, TypeScript, Tailwind CSS, and `sql.js` WASM tracing `querymate.db` into Vercel serverless routes.
- **Data Science Pipeline:** Python, Pandas, NumPy, Scikit-learn, Matplotlib, and Jupyter Notebooks (`01_EDA` through `04_QueryMate`).

## Limitations & Lessons Learned

- Natural-language SQL needs tight schema grounding and strict read-only validation before execution—especially when users ask ambiguous multi-table aggregation questions.
- Bundling `sql.js` + a compact indexed SQLite snapshot kept serverless deployment fast and predictable without maintaining an external database server.
