---
title: Podcast-OS
banner: /works/podcast-os/banner.jpg
year: 2026
role: Agentic AI / Creator Technology
tags: [Next.js, TypeScript, FastAPI, Gemini, LangChain, ChromaDB]
github: https://github.com/SiddSynth/Podcast-OS
---

> **Less production chaos. More meaningful conversations.** Podcast-OS is a modular operating system concept for podcast creators and production teams.

## The Problem

Running a thoughtful podcast involves hours of scattered glue work before and after hitting record: digging through guest interviews, drafting non-repetitive questions, hunting down exact quotes across past episodes, turning long transcripts into short clips, and writing sponsor outreach.

## My Approach

I wanted to bring those workflows under one roof as specialized, modular agents sharing a single persistent knowledge base—paired with a dual-mode execution engine so the entire interface can be explored offline before wiring live API keys.

## What I Built & Key Features

**Implemented Workflows (MVP & Engagement Modules):**
- **Guest Research Agent:** Synthesizes guest background notes and generates 50 categorized interview questions (Icebreakers, Contrarian, Future, Business).
- **PodcastGPT (Semantic Transcript Search):** Embeds uploaded transcripts into ChromaDB and retrieves exact quotes, timestamps, and confidence scores.
- **Viral Shorts Finder & Content Repurposer:** Surfaces candidate high-retention hooks from transcripts and drafts platform-specific LinkedIn posts, threads, and newsletters.
- **Knowledge Base & Sponsor Outreach:** Supports PDF, DOCX, TXT, CSV, and Markdown ingestion plus automated sponsor brief drafting and a prompt template library.

**Planned Roadmap Concepts (Not Yet Built):**
- End-to-end **AI Producer** multi-channel scheduling, cross-guest **Comparison**, and a drag-and-drop **AI Workflow Builder**.

## Technical Architecture

- **Frontend:** Next.js (App Router), React, TypeScript, Tailwind CSS v4, and Framer Motion.
- **Backend & AI:** FastAPI, Python, Pydantic, SQLAlchemy, Google Gemini API, LangChain, ChromaDB, and SQLite (with PostgreSQL readiness).

## Limitations & Lessons Learned

- **Demo Mode vs. Live Mode:** By default (when no `GEMINI_API_KEY` or `TAVILY_API_KEY` is configured), Podcast-OS runs in **Demo Mode** with pre-seeded SQLite data and deterministic mock agent responses; supplying keys switches the pipeline to live LLM and search execution.
- Scoping multiple agents into one cohesive UX taught me that shared state and predictable fallbacks matter just as much as the individual prompts.
