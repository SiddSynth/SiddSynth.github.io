---
title: PodcastOS — The Cutting Room
banner: /works/podcast-os/cover.webp
year: 2026
role: Creative AI Systems / Full-Stack
tags: [Agentic AI, Next.js, FastAPI, ChromaDB, Gemini]
link: https://podcast-os-wwhj.vercel.app/
github: https://github.com/SiddSynth/Podcast-OS
---

> **Good conversations deserve a second life.** An AI-assisted production workspace connecting guest research, transcript cutting, semantic search, multi-format repurposing, and sponsor outreach inside one episode-centric flow.

## The idea

Most of the work around a long-form interview happens away from the microphone: piecing together guest research without repeating old questions, hunting for a half-remembered quote across an hour-long transcript, trimming candidate short clips, and turning one conversation into written follow-ups.

I built PodcastOS — The Cutting Room to organize that messy creator workflow around a single active episode—while staying honest about where retrieval stops and editorial judgment begins.

## What I built

PodcastOS centers its workspace around the **Cutting Room** (`/cutting-room`) and four connected stages:

- **Studio (`/`):** Episode hub tracking the active session, saved clip shortlists, and quick-start flows for guest prep, transcript import, YouTube URLs, or a one-click curated demo episode (*Ep. 014 — Maya Nair on Field Recording & Designing Quiet Rooms*).
- **Prepare (`/prepare`):** The Interview Wall gathers available public sources (Wikipedia API, optional Tavily search, and SSRF-guarded URL scraping), keeps verified background strictly separate from AI-suggested themes, and pairs a 50-question bank with an editable, reorderable Interview Shortlist.
- **The Cutting Room (`/cutting-room`):** A four-region editing desk combining ranked clip candidates, a synchronized YouTube IFrame Player (or a Transcript Storyboard preview when no video file is attached), an inspector for boundary trimming, editing/B-roll notes, and **PodcastGPT** conversation search, plus a proportional Episode Transcript Timeline along the bottom.
- **Repurpose & Partnerships (`/repurpose`, `/partnerships`):** Drafts editable LinkedIn posts, social threads, newsletters, carousel outlines, and captions directly from transcript passages, and separates retrieved brand facts from alignment hypotheses and creator-supplied CPM/CTR outreach math.

## How it works

1. **Episode Context & Session Isolation:** A React context (`episodeContext.tsx`) keeps the active episode, transcript segments, and shortlisted clips synchronized across workspace views, scoping uploads and sessions via browser `X-Session-Id`.
2. **Backend Orchestration (`FastAPI` + `ChromaDB`):** A Python FastAPI backend handles transcript parsing, persistent SQLite storage, and ChromaDB vector indexing (`podcast_gpt.py`, `kb.py`) for semantic quote retrieval across uploaded transcripts and Knowledge Base files (`.txt`, `.md`, `.srt`, `.vtt`, `.csv`, `.pdf`, `.docx`).
3. **Three Explicit Execution Modes:** Every action reports whether it ran via **Live AI Analysis** (`GEMINI_API_KEY` via `google-genai`), **Local Deterministic** processing (local transcript parser, heuristic editorial scoring, vector retrieval, extractive outlines), or **Curated Demo** (*Ep. 014*), rather than silently faking live responses when keys are absent or external fetches fail.

## Key features

- Four-region **Cutting Room** with proportional transcript timeline, clip boundary trimming (`Recalculate`), and shortlist exports (Markdown, JSON, and `.srt` subtitles when real timestamps exist).
- **PodcastGPT** semantic conversation search returning grounded passages, timestamps, and vector similarity scores.
- **Prepare** workspace separating verified source facts from AI-suggested interview angles.
- **Repurpose** studio keeping verbatim source transcripts visible beside editable multi-format drafts.
- **Knowledge Base**, **Prompt Library**, and **Analytics** tracking measured run counts and latencies.

## A closer look

![PodcastOS — The Cutting Room four-region workspace](/works/podcast-os/cover.webp)

*The Cutting Room: ranked clip candidates on the left, Transcript Storyboard Preview in the center, Edit Package controls on the right, and the proportional Episode Transcript Timeline below.*

![PodcastGPT semantic transcript search](/works/podcast-os/transcript-search.webp)

*PodcastGPT searching across indexed transcript passages and returning timestamped quotes with vector similarity scores.*

![Prepare: The Interview Wall guest research workspace](/works/podcast-os/guest-research.webp)

*Prepare: source-grounded guest background alongside a reorderable, editable Interview Shortlist.*

![Repurpose workspace with original transcript and LinkedIn draft](/works/podcast-os/repurpose-workspace.webp)

*Repurpose: transforming a selected clip excerpt into editable LinkedIn, thread, newsletter, and carousel drafts while keeping the source transcript in view.*

## Engineering decisions

- **Vercel + Separate Persistent Backend Design:** Because Vercel serverless functions cannot hold persistent SQLite and ChromaDB volumes, the Next.js 16 frontend proxies `/api/backend/*` to FastAPI (`BACKEND_API_URL`) when configured, while falling back cleanly to a serverless-safe local deterministic + Curated Demo engine so visitors can test the full UI immediately.
- **No Fabricated Timestamps or Metrics:** Subtitles (`.srt`) only export when real timestamps exist in the source transcript, and clip scores are explicitly labelled as structural editorial heuristics (`Strong opening`, `Standalone clarity`, `Novelty`) rather than predicted views.

## Current scope and limitations

- **No In-Browser Video or Audio Rendering:** PodcastOS prepares verified cut timestamps, B-roll/editing notes, JSON packages, and `.srt` files for external editors (Premiere Pro, DaVinci Resolve, CapCut); it does not render or export trimmed media files directly.
- **No Automatic Publishing:** Repurpose drafts and sponsor outreach emails are strictly editable drafts—nothing posts or sends automatically.
- **YouTube Caption Dependency:** YouTube URL analysis relies on accessible caption tracks; videos without captions require pasting a transcript manually.
- **Heuristic & Similarity Limits:** Vector similarity measures semantic proximity, not factual accuracy, and heuristic clip scores are editorial aids rather than virality guarantees.
