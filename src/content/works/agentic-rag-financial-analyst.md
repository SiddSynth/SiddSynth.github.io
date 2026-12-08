---
title: The Footnote — Agentic Financial Research
banner: /works/agentic-rag-financial-analyst/cover.webp
year: 2026
role: Hybrid RAG / Financial Intelligence
tags: [Hybrid RAG, BM25 + RRF, Pandas, SEC 10-K, Next.js, FastAPI]
link: https://agentic-rag-financial-analyst-pxwu.vercel.app/
github: https://github.com/SiddSynth/agentic-rag-financial-analyst
---

> **Don't take the AI's word for it.** An evidence-first financial research desk pairing historical SEC Form 10-K retrieval with deterministic Pandas worksheets, clickable citations, and an inspectable execution path.

## The idea

Standard RAG pipelines struggle with financial filings in two predictable ways: vector similarity is terrible at arithmetic (growth rates, margins, multi-year comparisons), and asking about one company's risk factors can easily pull nearly identical boilerplate from another company's 10-K.

The Footnote turns that prototype into an editorial research publication built around a simple rule: every claim should link directly to the verbatim filing passage or CSV worksheet that produced it.

## What I built

- **The Research Desk:** Instead of a generic chat stream, each query generates a structured **Research Brief** with numbered inline footnotes (`[1]`, `[2]`), a **Calculation Receipt** whenever numbers are involved, and explicit **Limitations & Missing Information** boundaries.
- **Follow the Footnote:** Clicking any inline citation opens a margin evidence inspector displaying the verbatim SEC 10-K passage, stable `chunk_id`, BM25/Vector/RRF ranks, and a direct link to the original SEC EDGAR filing.
- **Behind the Answer:** An expandable execution-path diagram showing the exact route (`NUMERIC`, `NARRATIVE`, or `MIXED`), detected entities, chunk counts scanned, and RRF scores.
- **The Archive & Engine Views:** Browse corporate dossiers and CSV tables for Apple (`AAPL`), Microsoft (`MSFT`), and NVIDIA (`NVDA`), or inspect the system's architectural upgrades and evaluation methodology.

## How it works

1. **Corpus & Scope Guard (`backend/corpus.py`):** Pre-ingests three historical SEC Form 10-K filings (`aapl_fy23.html` with `283` chunks, `msft_fy23.html` with `469` chunks, and `nvda_fy24.html` with `486` chunks—`1,238` prose chunks total) alongside `data/key_financials.csv`. Out-of-scope questions (such as live stock prices) trigger an honest insufficient-evidence brief rather than guessing.
2. **Three-Way Query Router (`NUMERIC` / `NARRATIVE` / `MIXED`):** Numeric questions route to Pandas, narrative questions route to Hybrid RAG, and mixed questions (e.g., *"How much did NVIDIA's revenue grow between FY2023 and FY2024, and what factors contributed to that growth?"*) run both paths and combine them into one brief.
3. **Per-Company Hybrid Retrieval + RRF (`backend/rag_engine.py`):** Detects every mentioned company (`detect_companies`), runs independent per-filing BM25 lexical search and ChromaDB (`all-MiniLM-L6-v2`) dense vector search, and fuses ranks via Reciprocal Rank Fusion (`k=60`) keyed strictly by `chunk_id`.

## Key features

- Safe Pydantic-validated `CalculationRequest` Pandas execution (`lookup`, `compare`, `yoy_growth`, `sum`, `difference`, `ratio`, `ranking`) with zero `eval()`.
- Clickable footnote citations verified programmatically against retrieved chunks before rendering.
- Transparent Calculation Receipts displaying exact CSV input rows, mathematical formula, and Tufte-style comparison bars.
- Multi-company retrieval isolation preventing cross-filing boilerplate collisions.
- Zero-credential **Curated Demo Mode** running real deterministic CSV math and pre-verified verbatim 10-K excerpts.

## A closer look

![The Footnote — Research Desk with mixed query brief and Footnote evidence panel](/works/agentic-rag-financial-analyst/cover.webp)

*The Research Desk answering a mixed NVIDIA query, with inline footnotes `[1]` and `[2]` linked to the sticky `Follow the Footnote` evidence inspector.*

![Deterministic Pandas Calculation Receipt](/works/agentic-rag-financial-analyst/calculation-receipt.webp)

*The Calculation Receipt exposing exact `key_financials.csv` input rows, the YoY growth formula (`+125.85%`), and comparison bars.*

![Behind the Answer execution trace and RRF rankings](/works/agentic-rag-financial-analyst/behind-the-answer.webp)

*Behind the Answer: visual routing diagram (`MIXED` path) alongside measured timing and chunk-level BM25, Vector, and RRF scores.*

![The Archive corporate dossiers and structured tables](/works/agentic-rag-financial-analyst/document-archive.webp)

*The Archive: corporate dossiers for Apple, Microsoft, and NVIDIA with chunk counts, filing links, and structured annual financial tables.*

![Engine and Evaluation transparency view](/works/agentic-rag-financial-analyst/engine-evaluation.webp)

*Engine & Evaluation: documenting the removal of `eval()`, multi-company isolation, and honest caveats around the legacy 25-query simulation baseline.*

## Engineering decisions

- **Replaced `eval()` With Explicit Operations (`backend/calculator.py`):** Earlier prototypes evaluated LLM-generated Python expressions. Replacing that with a strict Pydantic schema of seven audited Pandas operations eliminated arbitrary code-execution risk and added division-by-zero and missing-year guards.
- **Untrusted-Data Delimiters & Citation Stripping:** Retrieved SEC excerpts are wrapped in `<filing_excerpt>` delimiters, and a programmatic validator strips any citation index not present in the retrieved chunk list.

## Current scope and limitations

- **Historical Corpus Scope:** Covers one Form 10-K per company (`AAPL` FY23, `MSFT` FY23, `NVDA` FY24) and four annual CSV metrics across two fiscal years each—no live market prices, 10-Q filings, or investment advice.
- **Simulated vs. Live Execution:** The deployed frontend runs in **Curated Demo Mode** (live deterministic CSV math + curated verbatim 10-K briefs) unless connected to a FastAPI backend configured with `GOOGLE_API_KEY` for open-ended live Gemini routing and synthesis.
- **Honest Benchmark Disclosure:** The earlier 25-query benchmark (`100%` router match, `100%` regex citation check, `94%` keyword overlap in `data/eval_results.csv`) ran in simulation mode (`USE_LIVE_API = False`) using cached answers and regex checks—it is explicitly labelled in the UI as a non-live baseline rather than an independent audit.
