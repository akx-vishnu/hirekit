# HireKit devlog

## 2026-12-04: Day 2 · M2 job match, M3 tailoring, M4 tracker, M5 ATS export, shipped

**Built**
- M2 job match: a curated skill dictionary (~50 skills, aliases on word boundaries), a match score, matched / missing / extra lists, and a flag for skills that appear only in bullets.
- M3 tailoring: per-bullet suggestions (weak openers rewritten to action verbs, a reminder to add a number), a word-level before/after diff (LCS), and accept-one-at-a-time application to the resume.
- M4 tracker: five-column board, follow-up dates with overdue flags, status moves via keyboard-accessible selects, CSV export with formula-injection guards, IndexedDB storage.
- M5 export: single-column ATS document printed through a print stylesheet; hidden on screen, rendered into `document.body` through a portal.
- 70 unit tests (was 45). Lint and typecheck clean. Build passes.

**Scope cut (on purpose)**
- Dropped semantic embeddings and WebLLM rewriting from M2 and M3. Both need large model downloads and a GPU, and could not be verified in this run. The dictionary and rule-based rewrites ship today and work offline.

**Key decision / hard bugs**
- Per-bullet "Mention X if you used it here" hints were noise: in the browser, a job's Docker and React hint appeared on a bullet about Tkinter. Fix: removed the per-bullet guess and show one panel-level list of skills that are listed but never appear in a bullet.
- Regex alias boundaries: `js` matched inside `Node.js`, and `git` matched inside `GitHub` until the alias lookahead handled `.`. Fix: lookbehind and lookahead both exclude `.`, and tests cover `Node.js`, `Next.js`, `javascript` and `GitHub`.
- Mojibake: several source and doc files held UTF-8 text re-saved as cp1252 (`â€“` for `–`). Fixed run by run, then grep confirmed no `â` remains.

**Lesson:** a skill matcher is only as good as its word boundaries. Write the boundary tests before the dictionary.

**Verified in the built-in browser:** sample resume loads; match shows 85% of 13 skills for the sample job with gaps Testing and Accessibility; tracker adds an application, shows an overdue follow-up in red, and moves it between columns; no console errors.

**Screenshots** (marketing/, gitignored): marketing/carousel/slide-01..09.png, marketing/carousel/HireKit-carousel.pdf, and app screens in marketing/carousel/shots/.

## 2026-12-03 (evening): Day 1 · scaffold + M1 resume parser

**Built**
- Project scaffold: Vite + React 19 + strict TypeScript, Vitest, oxlint, GitHub Actions CI, Vercel.
- Layout-aware resume parser: PDF (pdf.js in its own worker), DOCX (mammoth) and TXT to structured JSON (contact, links, summary, grouped skills, experience, projects with tech stack, education, extra sections).
- Workspace UI: drag-and-drop upload or sample resume, full editor (reorder roles and bullets, skill chips, free-text dates), live resume health score, structured JSON / extracted-text panel, IndexedDB autosave, JSON export and re-import.

**Key decision / hard bug**
- PDFs do not contain lines, only positioned text runs. A naive `items.join(' ')` scrambled right-aligned dates into job titles. Fix: group runs by baseline, sort left to right, and turn any wide gap into a tab column stop. Wrapped bullets are rejoined with a continuation heuristic.
- Bullet textareas clipped after a viewport change. Fixed with CSS `field-sizing: content` plus a ResizeObserver fallback.

**Lesson:** test parsers against a real document as a golden fixture; synthetic strings never contain the layout quirks that matter.

**Numbers:** real 1-page resume to 4 roles, 3 projects, 48 skills in 9 groups, 3 education rows, 3 extra sections; 45 unit tests.

**Screenshots** (marketing/, gitignored):
- marketing/m1-editor-1200x675.png
- marketing/m1-experience-1080x1350.png
- marketing/m1-landing-1200x675.png