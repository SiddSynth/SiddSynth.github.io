---
title: Agentic RAG Financial Analyst
year: 2026
role: LLM Engineering / Financial Intelligence
tags: [Python, LangChain, Gemini, ChromaDB, BM25, Reciprocal Rank Fusion, Pandas]
github: https://github.com/SiddSynth/agentic-rag-financial-analyst
---

> **Because financial answers need more than confident-sounding text.** An agentic retrieval system for analyzing and comparing SEC 10-K filings from Apple, Microsoft, and NVIDIA.

## The Problem

Standard RAG pipelines break down on financial filings in two predictable ways:
1. **Mathematical Hallucinations:** Chunk retrieval is bad at calculating YoY growth rates, margins, or multi-year comparisons reliably.
2. **Cross-Company Context Bleed:** Asking about risk factors for one company often pulls nearly identical boilerplate paragraphs from another company's filing.

## My Approach

Split the workload at query time with an LLM router: route quantitative questions to deterministic Pandas execution over structured `key_financials.csv`, and route narrative questions to an entity-filtered Hybrid RAG retriever combining semantic vector search (ChromaDB) with keyword matching (BM25) fused via Reciprocal Rank Fusion (RRF).

## What I Built & Key Features

- **LLM Query Router (`agentic_rag.py`):** Directs numeric queries to a safe Pandas expression evaluator and narrative/risk queries to the Hybrid RAG pipeline.
- **Metadata-Filtered Hybrid Retrieval (`query_rag.py`):** Extracts target company entities at query time (`nvda_fy24.html`, etc.) across `1,308` ingested 10-K chunks, merges ChromaDB + BM25 via RRF, and cites exact source files in answers.
- **Automated Evaluation Harness (`evaluate_system.py`):** Supports both offline simulation mode (default, to preserve API quota) and live Gemini mode.

## Documented Benchmark Results (Project Harness)

On the repository's own **25-question evaluation set** (12 numeric/calculation queries, 13 narrative/risk queries), evaluated via a programmatic rule-based harness:
- **Router Accuracy:** `100.0%`
- **Faithfulness (Source Grounding & Citations):** `100.0%` under the project's evaluation methodology
- **Answer Relevancy:** `94.0%`
- **Average Latency:** `2.63 seconds`

*Note: These metrics reflect the project's own 25-query benchmark harness (which defaults to simulation/offline mode unless live API evaluation is explicitly triggered) and should not be treated as universal or independently audited financial-grade benchmarks.*

## Technical Architecture

- **Ingestion & Storage:** SEC EDGAR HTML parsers (`BeautifulSoup`), `sentence-transformers`, ChromaDB (`chroma-hnswlib`), `rank_bm25`, and structured Pandas CSV tables.
- **Orchestration & LLM:** Python, LangChain, and Google Gemini (`langchain-google-genai`).

## Limitations & Lessons Learned

- Routing quantitative questions away from pure vector RAG eliminated arithmetic drift immediately, though maintaining clean structured CSV extraction still requires careful SEC table parsing upstream.
- Evaluating on a 25-question self-authored suite is great for rapid iteration, while real-world coverage would require adversarial multi-filing queries and independent human review.
