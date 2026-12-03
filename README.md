# HireKit: private AI job-search copilot

Parse your resume, match it to job descriptions and tailor it with an on-device AI model. Everything runs in your browser: no sign-up, no server, your resume never leaves your device.

**Live:** https://hirekit-akshaj.vercel.app

> Built in public, milestone by milestone. See [DEVLOG.md](DEVLOG.md).

## Status

| Milestone | What | Status |
|---|---|---|
| M1 | Resume parser (PDF/DOCX/TXT → structured JSON) + editor + health check | ✅ done |
| M2 | JD analyzer: skill extraction, semantic match score (embeddings), gap list | next |
| M3 | Tailored bullet suggestions with a small WebLLM model, before/after diff | planned |
| M4 | Application tracker (kanban, reminders, CSV export) | planned |
| M5 | ATS-friendly PDF export, launch | planned |

## Features so far

- **Layout-aware PDF parsing.** pdf.js (in its own worker) gives positioned text runs; HireKit rebuilds reading-order lines, keeps right-aligned date columns as tab stops, and uses font size to find section headings.
- **DOCX and TXT** via mammoth (headings, bold and list items are kept as hints).
- **Structured output:** contact, links, summary, grouped skills, experience, projects (with tech stack), education and any extra sections (certifications, publications, languages…).
- **Full editor:** reorder roles and bullets, skill chips, free-text dates, add/remove anything.
- **Resume health score:** quantified bullets, weak openers ("responsible for…"), bullet length, missing fields.
- **Local-first:** autosaves to IndexedDB; export/import as JSON.

## Architecture

```mermaid
flowchart LR
  F[PDF / DOCX / TXT] --> X[extract/*<br/>pdf.js worker · mammoth]
  X -->|TextLine[] with size + column tabs| S[parser/sections<br/>heading detection]
  S --> C[contact]
  S --> K[skills]
  S --> E[entries<br/>experience · projects · education]
  C & K & E --> R[(Resume JSON)]
  R --> UI[Editor · Health report · JSON view]
  R <--> DB[(IndexedDB)]
```

The parser is pure TypeScript (`src/lib/parser`), deterministic and unit-tested against a golden fixture of a real resume.

## Run locally

```bash
npm install
npm run dev      # http://localhost:5173
npm test         # vitest
npm run build
```

## Tech

React 19 · TypeScript (strict) · Vite · pdf.js · mammoth · idb-keyval · Vitest · oxlint · GitHub Actions · Vercel

---

Built by [Akshaj V Nair](https://akshajvnair-dev.vercel.app)
