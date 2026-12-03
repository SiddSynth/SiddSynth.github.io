---
title: GovOne
year: 2026
role: Civic Technology / Product Design
tags: [Next.js, React, TypeScript, Tailwind CSS, Accessibility]
link: https://gov-one-seven.vercel.app/
github: https://github.com/SiddSynth/GovOne
---

> **Government services shouldn't require a degree in navigating government websites.** An accessible citizen-services portal prototype simplifying discovery across English, Hindi, and Hinglish queries.

*Disclaimer: GovOne is an educational proof-of-concept prototype. It is not an official government service, does not connect to real government identity databases, and does not process real financial payments.*

## The Problem

Accessing central and state public services often means figuring out which ministry owns which form, decoding unfamiliar portal layouts, and hunting for eligibility checklists across dozens of separate domains.

## My Approach

Design a calm, high-contrast gateway centered around natural-language intent rather than department hierarchies—matching colloquial queries like *"license renew karwana hai"* or *"gaadi ka challan check karna"* to clear checklists, simulated application flows, and verified official `.gov.in` / `.nic.in` redirection notices.

## What I Built & Key Features

- **Intent-First Search Console:** Custom phonetic transliteration and intent matching across English, Hindi, and Hinglish.
- **Twelve Seeded Citizen Services:** Covers Driving Licence Renewal, Traffic Challan, Passport, PAN Card, ITR Filing, EPFO, Voter Registration, PMAY, NPS, Cyber Crime Reporting, PMJDY, and Aadhaar Appointment Booking.
- **Accessible UI Controls:** Contrast mode toggle, dynamic text scaling (`Normal`, `Large`, `Extra Large`), Noto Sans typography, and full keyboard focus rings targeting WCAG AA/AAA readability.
- **Simulated End-to-End Flow:** Mock profile prefilling, simulated QR payment reference receipts, multi-stage status tracking, and verified external portal interstitials.

## Technical Architecture

- **Frontend:** Next.js 15 (App Router), React 19, TypeScript, Tailwind CSS v4, and Lucide React.

## Limitations & Lessons Learned

- All profile prefilling, payments, and application status updates are strictly simulated in client state for demonstration—production civic software requires formal identity verification, security audits, and agency APIs.
- Designing for multilingual Hinglish phrasing highlighted how much friction disappears when search adapts to how people actually speak rather than official form titles.
