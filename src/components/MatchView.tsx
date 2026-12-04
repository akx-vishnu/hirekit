import { useMemo } from 'react'
import { analyzeMatch } from '../lib/match/analyze'
import type { Resume } from '../lib/types'
import { ScoreRing } from './ReportPanel'

export const SAMPLE_JOB = `Frontend Engineer (React + TypeScript), remote

We are hiring a frontend engineer to build customer dashboards.
You will work with React, TypeScript and Next.js, consume REST APIs from a Node.js or FastAPI backend,
and write tests with Vitest. Experience with PostgreSQL, Docker and CI/CD is a plus. Familiarity with
accessibility (WCAG) and Tailwind CSS is welcome.`

interface Props {
  resume: Resume
  jobText: string
  onJobText: (v: string) => void
  onTailor: () => void
}

function Chips({ items, tone, empty }: { items: string[]; tone: 'good' | 'bad' | 'muted'; empty: string }) {
  if (items.length === 0) return <p className="tiny">{empty}</p>
  return (
    <ul className="tag-list">
      {items.map((s) => (
        <li key={s} className={`tag ${tone}`}>
          {s}
        </li>
      ))}
    </ul>
  )
}

export function MatchView({ resume, jobText, onJobText, onTailor }: Props) {
  const result = useMemo(() => (jobText.trim() ? analyzeMatch(resume, jobText) : null), [resume, jobText])

  return (
    <section className="match" aria-labelledby="match-h">
      <div className="panel">
        <div className="panel-head">
          <h2 id="match-h">Paste a job description</h2>
          <button type="button" className="ghost sm" onClick={() => onJobText(SAMPLE_JOB)}>
            Try a sample job
          </button>
        </div>
        <label className="sr-only" htmlFor="jd">
          Job description
        </label>
        <textarea
          id="jd"
          className="jd"
          value={jobText}
          onChange={(e) => onJobText(e.target.value)}
          placeholder="Paste the full job post here. Nothing leaves your browser."
          rows={10}
        />
      </div>

      {result && (
        <div className="panel result" aria-live="polite">
          <div className="result-head">
            {result.score === null ? (
              <p className="muted">No known skills found in this post. Add more detail about the stack.</p>
            ) : (
              <>
                <ScoreRing value={result.score} />
                <div>
                  <h3>
                    Skill match: {result.score}% of {result.matched.length + result.missing.length} skills
                  </h3>
                  <p className="muted small">Skills found by the dictionary in the job post and in your resume.</p>
                  <button type="button" className="ghost sm" onClick={onTailor}>
                    Tailor my bullets
                  </button>
                </div>
              </>
            )}
          </div>

          <h4>You have</h4>
          <Chips items={result.matched} tone="good" empty="None of the requested skills are on your resume yet." />
          {result.inBulletsOnly.length > 0 && (
            <p className="tiny">
              Only in your bullets, not the skills list: {result.inBulletsOnly.join(', ')}. Add them to the skills section.
            </p>
          )}

          <h4>Gaps to close</h4>
          <Chips items={result.missing} tone="bad" empty="No gaps: you cover every skill in this post." />

          {result.extra.length > 0 && (
            <>
              <h4>Not asked for</h4>
              <Chips items={result.extra} tone="muted" empty="" />
            </>
          )}
        </div>
      )}
    </section>
  )
}
