---
title: Placeholder Architecture Study
year: 2026
role: Placeholder / Systems Demo
tags: [Temporary Content, Markdown Ready, 2.5D Stage]
---

> **Temporary Placeholder Entry:** This markdown document demonstrates the build-time `workDocs.ts` + `react-markdown` detail pipeline adapted from `sen-3d-resume`. Replace files in `src/content/works/<slug>.md` with real project write-ups in the next phase.

## How This Pipeline Works

Each project item in `src/data/works.ts` links via its `slug` field to a corresponding `.md` file under `src/content/works/`.

- Frontmatter fields (`title`, `year`, `role`, `tags`, `link`, `banner`) are parsed automatically at build time.
- Standard Markdown elements—headings, lists, **emphasis**, blockquotes, and code snippets—render inside the full-screen `WorkDetail` modal.
- Items without a matching `.md` file fall back cleanly to the shared placeholder template.
