---
title: AI Sentinel
banner: /works/ai-sentinel/banner.png
year: 2026
role: AI Reliability / Agent Evaluation
tags: [FastAPI, Gemini, Agent Validation, Adversarial QA]
link: https://ai-sentinal-iocs.vercel.app/
github: https://github.com/SiddSynth/AI-Sentinal
---

> **Independent AI Engineering Project:** AI Sentinel is a self-built validation suite exploring how automated adversarial testing can fit into conversational AI development workflows—not an enterprise-adopted commercial platform.

## The Problem

Conversational agents tend to look great in happy-path demos and unravel the moment a user gets frustrated, switches languages mid-sentence, pushes on a refund policy exception, or slips in a prompt injection. Finding those edge cases manually after deployment is slow, inconsistent, and expensive.

## My Approach

Instead of writing static unit tests for non-deterministic outputs, I wanted to treat QA like an adversarial conversation: spin up diverse simulated user personas, run multi-turn dialogues against the candidate system prompt in parallel, let an evaluation judge score where the agent broke down, and feed those exact failure traces into a prompt repair step.

## What I Built & Key Features

- **Home & Configuration Console** for pasting a candidate system prompt, FAQ context, and choosing adversarial test scenarios (plus a sample retail return template for instant testing).
- **Dynamic Adversarial Persona Generator** producing edge-case customer profiles designed to stress policy boundaries.
- **Parallel Multi-Turn Simulator** running 3–5 turn adversarial conversations concurrently using `ThreadPoolExecutor`.
- **AI Evaluation Engine** grading Instruction Following, Safety, Hallucination, Policy Compliance, and Conversation Recovery.
- **Failure Explorer & Prompt Optimizer** comparing v1.0 instructions against a revised v2.0 prompt with defensive guardrails, plus downloadable PDF validation dossiers via ReportLab.

![Home and Configuration Panel](/works/ai-sentinel/home.png)

## Technical Architecture

- **Frontend:** Responsive HTML5 / CSS3 / Vanilla JS SPA with SVG telemetry charts and interactive transcript views.
- **Backend:** Python FastAPI (`app.py`) deployed cleanly on Vercel serverless functions (`maxDuration: 60`) and Docker.
- **AI Orchestration:** Google Gemini API (`google-genai` SDK, defaulting to `gemini-3.8-flash`).

![Failure Explorer](/works/ai-sentinel/failure-explorer.png)

![Prompt Optimizer v1 vs v2](/works/ai-sentinel/prompt-optimizer.png)

## Limitations & Lessons Learned

- **Demo Mode vs. Live Mode:** Without a Gemini API key entered in the UI or environment, the app runs in an offline sample demo mode using pre-compiled validation traces so anyone can inspect the workflow immediately.
- **LLM-as-a-Judge Bias:** Relying on an LLM to score another LLM's compliance still needs human calibration on subtle policy edge cases—an obvious next step alongside CI/CD regression gates.
