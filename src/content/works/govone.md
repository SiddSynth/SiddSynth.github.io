---
title: GovOne — Government, Made Human
banner: /works/govone/cover.webp
year: 2026
role: Civic Technology / Accessible UX
tags: [Next.js, Multilingual Search, Accessible UX, TypeScript, Tailwind CSS]
link: https://gov-one-seven.vercel.app/
github: https://github.com/SiddSynth/GovOne
---

> **Government, made human.** An independent educational civic-technology prototype organizing public service discovery around everyday citizen needs across English, Hindi, and Hinglish.

*Disclaimer: GovOne is an independent educational prototype, not an official government portal. It has no government affiliation, makes no live calls to government or DigiLocker databases, and does not process real applications or financial payments.*

## The idea

Finding out how to renew a driving licence, check a traffic challan, or look up an EPF balance usually requires knowing which ministry owns the portal before you even start searching. Official websites tend to reflect organizational charts rather than how ordinary people actually phrase their problem.

GovOne explores what happens when you flip that entry point around: let someone describe what they need in plain English, Hindi, or Hinglish, help them check their paperwork locally first, and hand them off safely to the real `.gov.in` or authorized portal.

## What I built

- **Intent-First Discovery (`/` & `/services`):** Search in English, Devanagari Hindi, or colloquial Hinglish (like *"Mujhe driving licence renew karwana hai."*) across **12** verified citizen service guides grouped into six everyday categories (*Drive and travel*, *My documents*, *Money and tax*, *Home and benefits*, *My vote*, and *Report fraud*).
- **Your Service Journey (`/services/[id]`):** A four-stage interactive preparation flow—*1. Understand*, *2. Prepare docs*, *3. Official process*, and *4. Official portal*—featuring required vs. conditional document checklists, quick self-checks, local progress tracking, and a print-friendly preparation sheet.
- **Safe Official Redirection:** A native `<dialog>` interstitial (`OfficialRedirectDialog.tsx`) that verifies the destination against an explicit HTTPS allowlist (`officialDestinations.ts`), surfaces the exact target hostname, and reminds users that GovOne never collects logins or OTPs.
- **Separate Prototype Sandbox (`/prototype`):** A clearly bannered simulation mode using fictional sample citizens (*Asha Verma* and *Kabir Nair*) and `DEMO-` reference IDs to demonstrate unified digital forms and status tracking without collecting real data.

## How it works

1. **Deterministic Multilingual Search (`src/utils/searchEngine.ts`):** Runs locally with zero LLM dependencies. It normalizes Unicode (`NFC`) across Latin and Devanagari scripts, strips English/Hinglish/Hindi conversational stop-words, maps common spelling variants (`licence`/`license`, `aadhaar`/`aadhar`), and surfaces clear disambiguation when a short query matches multiple services.
2. **Accessibility-First Controls (`AccessibilityContext.tsx`):** Pairs `Noto Sans` and `Noto Sans Devanagari` typography with a persistent toolbar for High Contrast mode, 3-step text scaling (`A-`, `A`, `A+`), Reduced Motion, and instant `EN` / `हिन्दी` UI switching.
3. **Zero Personal Data Storage:** Local storage is restricted strictly to UI accessibility preferences, checklist tick states, and `DEMO-` sandbox walkthrough metadata—never Aadhaar, PAN, phone numbers, or uploads.

## Key features

- Natural-language deterministic search across **English**, **Hinglish**, and **Hindi (Devanagari)**.
- **12** citizen service guides audited against official portal URLs (`sarathi.parivahan.gov.in`, `echallan.parivahan.gov.in`, `www.passportindia.gov.in`, `www.digilocker.gov.in`, `appointments.uidai.gov.in`, `www.incometax.gov.in`, `voters.eci.gov.in`, `cybercrime.gov.in`, and more).
- Interactive 4-stage preparation checklist with local-only progress and print support.
- Accessibility toolbar (high contrast, font scaling, reduced motion, bilingual interface).
- Explicitly isolated Prototype Sandbox (`/prototype`, `/services/[id]/apply`, `/track`) with `DEMO-` placeholders.

## A closer look

![GovOne citizen-first discovery homepage](/works/govone/cover.webp)

*Citizen discovery homepage featuring the persistent accessibility toolbar, prototype disclaimer, natural-language search, and everyday categories.*

![Hinglish search matching Renew Driving Licence](/works/govone/hinglish-search.webp)

*Deterministic Hinglish query matching ("Mujhe driving licence renew karwana hai.") directly to the Renew Driving Licence preparation guide.*

![Four-stage Service Journey and local document checklist](/works/govone/service-journey.webp)

*Your Service Journey: local document preparation progress, required vs. conditional paperwork, and quick self-check.*

![Explicitly labelled Prototype Sandbox with fictional sample citizens](/works/govone/prototype-sandbox.webp)

*Prototype Sandbox: visually separated simulation mode using fixed fictional profiles (`DEMO-ID-0000-0001`) so visitors can explore a unified form flow without entering personal details.*

## Engineering decisions

- **No LLM Search Dependency:** Building a deterministic, Unicode-normalized intent matcher in TypeScript kept search instant, predictable, auditable, and free of API failures or hallucinated government rules.
- **Strict Separation Between Guidance and Simulation:** Earlier iterations mixed mock application forms close to real service links; separating `/prototype` behind explicit amber banners and `DEMO-` prefixes ensures nobody confuses a design simulation with an official submission.

## Current scope and limitations

- **Independent Educational Prototype:** GovOne has no government affiliation, no active DigiLocker or agency API integration, and does not submit applications or process payments.
- **Directory Scope (12 Services):** Covers 12 common central and state-guided services; municipal certificates, ration cards, and state-specific portals outside those 12 return an honest empty-scope notice.
- **Accessibility Target, Not Certification:** Interface patterns target WCAG 2.2 AA readability and keyboard navigation across tested flows, without claiming formal third-party WCAG certification.
