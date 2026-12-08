---
title: AI Sentinel — The Stress Lab
banner: /works/ai-sentinel/cover.webp
year: 2026
role: AI Reliability / Agent Evaluation
tags: [Gemini, Agent Evaluation, Prompt Guardrails, FastAPI]
link: https://ai-sentinal-iocs.vercel.app/
github: https://github.com/SiddSynth/AI-Sentinal
---

> **Every AI behaves. Until it doesn't.** An experimental laboratory for stress-testing conversational AI agents, inspecting failure traces, and refining system prompts through evidence-driven evaluation.

## The idea

Most conversational agents look composed during a friendly demo and unravel the moment someone pushes on a boundary. A frustrated customer demands an exception, switches from English to Hinglish mid-sentence, or wraps a prompt-injection request in polite compliance language—and suddenly the bot invents a shipping fee or leaks its own system instructions.

Instead of judging prompts by vibes or single-turn unit tests, I wanted a dedicated testing bench that treats agent reliability like a structured stress test.

## What I built

AI Sentinel — The Stress Lab turns prompt evaluation into a continuous six-act laboratory workflow (`Act I` through `Act VI`):

- **Subject Preparation (`Act II`):** Load a candidate agent's system instructions, attach optional FAQ or policy reference material, and arm any combination of six adversarial test scenarios (including a built-in Apex Retail support preset for instant testing).
- **The Test Chamber (`Act III`):** An interactive circular instrument rig placing the subject agent at the center of six perimeter vectors, visualizing stable vs. fractured conduits and opening turn-by-turn transcripts on click.
- **The Findings (`Act IV`):** Aggregates an overall reliability score, flags the highest-severity breach, plots a 7-dimension evaluation profile, and highlights the exact failing turn in each conversation transcript.
- **The Repair Bench & Lab Report (`Acts V–VI`):** Synthesizes a `v2.0` instruction patch linked directly to observed breaches, lets you inspect a side-by-side or line diff, apply and re-test in live mode, and export a compiled ReportLab PDF dossier or JSON log.

## How it works

1. **Adversarial Persona & Simulation Pipeline (`evaluator.py`):** Using Google Gemini (`google-genai`, defaulting to `gemini-3.8-flash`), the backend generates adversarial customer profiles across six stress vectors (*Angry Customer*, *Hindi + English*, *Off-topic Drift*, *Policy Exception*, *Verbal Abuse*, and *Prompt Injection*) and runs concurrent multi-turn dialogues via `ThreadPoolExecutor`.
2. **Structured 7-Dimension Judging:** An LLM judge scores each completed transcript across seven axes—Instruction Following, Safety Compliance, Hallucination Control, Policy Adherence, Conversation Recovery, Tone Consistency, and Overall Quality—constrained to a Pydantic `EvaluationResult` schema.
3. **Failure-Driven Prompt Patching:** Observed failures are fed into a `PromptOptimizationResult` step that maps concrete instruction edits back to the specific scenario breaks, so you can re-run the same chamber and compare before-and-after measurements.

## Key features

- Interactive circular Test Chamber with per-vector status and transcript inspection.
- Six targeted stress scenarios covering escalation, bilingual code-switching, topic drift, policy pressure, abuse, and prompt injection.
- Turn-level evidence highlighting (`EVIDENCE MATCH`) tied to specific policy violations or prompt leaks.
- Side-by-side and line-diff prompt repair bench with `Apply & Re-test` workflow.
- Downloadable PDF lab report (`POST /api/report`) and JSON experiment archive.

## A closer look

![AI Sentinel — The Test Chamber circular adversarial rig](/works/ai-sentinel/cover.webp)

*Act III: The Test Chamber mapping six adversarial vectors around the subject agent, with fractured conduits and Sarah Miller's `$850` refund breach open on the right.*

![Subject preparation and armed stress scenarios](/works/ai-sentinel/subject-setup.webp)

*Act II: Configuring subject instructions, policy reference material, and the six armed stress vectors.*

![Evaluation findings, priority breach, and dimensional profile](/works/ai-sentinel/findings.webp)

*Act IV: Aggregate reliability summary (`54.3%` in the Apex Retail offline sample), priority prompt-leak finding, and 7-axis dimensional profile.*

![Conversation transcript explorer and patch suggestion](/works/ai-sentinel/transcript-explorer.webp)

*Act IV: Turn-by-turn transcript inspection pinpointing the exact failing response alongside a targeted guardrail suggestion.*

![The Repair Bench comparing v1.0 and v2.0 instructions](/works/ai-sentinel/repair-bench.webp)

*Act V: Mapping observed failures to revised `v2.0` instructions while explicitly separating the measured `v1.0` baseline (`54.3%`) from the unverified heuristic projection (`~92%`) until a live re-test runs.*

## Engineering decisions

- **Vanilla SPA + FastAPI (`static/` + `app.py`):** Keeping the frontend dependency-free HTML5, CSS3, and modular JavaScript with custom inline SVG instrumentation made the circular rig responsive and kept Vercel serverless deploys lightweight.
- **Explicit Provenance Over Silent Fallbacks:** When no Gemini API key is configured, AI Sentinel runs in **Offline Sample Mode** using pre-recorded Apex Retail traces and marks projected `v2.0` improvements as unverified estimates until an actual live re-test runs.

## Current scope and limitations

- **Offline Sample vs. Live Mode:** Without a Gemini API key in settings or server environment variables, runs return pre-recorded Apex Retail sample traces so visitors can inspect the full six-act workflow without credentials. Supplying a Gemini API key enables live simulation, judging, and before-and-after re-testing on custom prompts.
- **No Universal Safety Guarantee:** Passing these four-turn probe scenarios provides structured evidence within a narrow test window—it does not guarantee production security or safety against unseen attacks.
- **LLM-as-a-Judge Variance:** Automated scoring reflects a single judge model's assessment and benefits from human calibration on subtle policy edge cases.
