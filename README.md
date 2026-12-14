# HireKit: private job-search copilot

![hirekit running at https://hirekit-akshaj.vercel.app](docs/screenshot.png)

Parse your resume, see how it matches a job post, tailor the bullets and track applications. Everything runs in your browser: no sign-up, no server, no API keys. Your resume never leaves your device.

**Live:** https://hirekit-akshaj.vercel.app

> Built in public. The build log is in [DEVLOG.md](DEVLOG.md).

## What it does

| Tab | What you get |
|---|---|
| **Resume** | Drop a PDF, DOCX or TXT. HireKit rebuilds it as structured data you can edit, scores it (quantified bullets, action verbs, missing fields), and exports a plain **ATS-friendly PDF** via the print dialog. |
| **Match a job** | Paste a job post. HireKit finds the skills it asks for, shows a match score, what you already have, what is missing, and skills you list but do not show. |
| **Tailor** | Suggestions per bullet: stronger action verbs, a reminder to add a number, and a word-level before/after diff. You accept each rewrite. It never invents experience. |
| **Tracker** | Kanban board (Saved, Applied, Interviewing, Offer, Closed), follow-up dates with overdue flags, and CSV export. |

Resume, tracker and autosave all stay in IndexedDB on this device.

## Architecture

```mermaid
flowchart LR
  F[PDF / DOCX / TXT] --> X[extract/*<br/>pdf.js worker · mammoth]
  X -->|TextLine[]| P[parser/*<br/>sections · entries · skills]
  P --> R[(Resume JSON)]
  R --> RPT[report.ts<br/>health checks]
  R --> M[match/analyze<br/>skill dictionary]
  JD[Job post text] --> M
  M --> T[tailor.ts<br/>suggestions + word diff]
  T -->|accept| R
  R --> ATS[AtsDoc<br/>print → PDF]
  R <--> DB[(IndexedDB)]
  APPS[tracker.ts<br/>status · CSV] <--> DB
```

- `src/lib` holds pure, unit-tested logic: parser, health checks, skill matching, bullet rewrites, tracker rules and CSV.
- `src/components` is UI only. `App.tsx` owns the tabs and the resume state.
- The skill dictionary (`src/lib/match/skills.ts`) matches aliases on word boundaries, so `Node.js` is not `JavaScript`, and `GitHub` is `Git`.

## Design decisions

- **No model download.** The first plan was embeddings and an in-browser LLM for rewrites. Both need large downloads and a GPU, and cannot be tested reliably here. The shipped version uses a curated skill dictionary and rule-based rewrites, so it opens instantly and works offline after the first load.
- **Honest rewrites.** The tailor step only rewrites weak openers. Anything that needs a number or a skill is a prompt for you to fill in, not text the tool writes for you.
- **Print instead of a PDF library.** The ATS export is a single-column document printed with a stylesheet, which keeps the bundle small and the text selectable.

## Run locally

```bash
npm install
npm run dev      # http://localhost:5173
npm test         # vitest (70 tests)
npm run lint     # oxlint
npm run build
```

## Tech

React 19 · TypeScript (strict) · Vite · pdf.js · mammoth · idb-keyval · Vitest · oxlint · GitHub Actions · Vercel

---

Built by [Akshaj V Nair](https://akshajvnair.vercel.app)

[![GitHub: akx-vishnu](https://img.shields.io/badge/GitHub-akx--vishnu-181717?logo=github)](https://github.com/akx-vishnu)
