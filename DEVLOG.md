# HireKit devlog

## 2026-12-03 (evening): Day 1 · scaffold + M1 resume parser

**Built**
- Project scaffold: Vite + React 19 + strict TypeScript, Vitest (45 tests), oxlint, GitHub Actions CI, Vercel.
- Layout-aware resume parser: PDF (pdf.js in its own worker), DOCX (mammoth) and TXT → structured JSON (contact, links, summary, grouped skills, experience, projects with tech stack, education, extra sections).
- Workspace UI: drag-and-drop upload or sample resume, full editor (reorder roles and bullets, skill chips, free-text dates), live "resume health" score (quantified bullets, weak openers, bullet length, missing fields), structured JSON / extracted-text panel, IndexedDB autosave, JSON export and re-import.

**Key decision / hard bug**
- PDFs don't contain "lines", only positioned text runs. A naive `items.join(' ')` scrambled right-aligned dates into job titles and put a header item from the top of the page at the very end. Fix: group runs by baseline (tolerance ∝ font height), sort left to right, and turn any gap wider than ~6 character widths into a `\t` column stop. The parser then treats tab-separated parts as columns (title | dates, project | tech stack), and font size separates headings from body text. Wrapped bullets are rejoined with a continuation heuristic (lowercase start, or previous line without terminal punctuation).
- Bug found in the browser, not in tests: bullet textareas clipped after a viewport change because auto-height was only measured on input. Fixed with CSS `field-sizing: content` plus a ResizeObserver fallback.

**Lesson:** test parsers against a real document as a golden fixture; synthetic strings never contain the layout quirks that matter.

**Numbers:** real 1-page resume → 4 roles, 3 projects, 48 skills in 9 groups, 3 education rows, 3 extra sections; 45 unit tests.

**Screenshots** (marketing/, gitignored):
- marketing/m1-editor-1200x675.png
- marketing/m1-experience-1080x1350.png
- marketing/m1-landing-1200x675.png
