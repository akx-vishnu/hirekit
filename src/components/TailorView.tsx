import { useMemo } from 'react'
import { applySuggestion, diffWords, skillsToWeave, suggestBullets, type Suggestion } from '../lib/tailor'
import type { Resume } from '../lib/types'

interface Props {
  resume: Resume
  jobText: string
  onAccept: (fn: (r: Resume) => Resume) => void
  onGoToMatch: () => void
}

function Diff({ before, after }: { before: string; after: string }) {
  return (
    <p className="diff">
      {diffWords(before, after).map((part, i) =>
        part.type === 'same' ? (
          <span key={i}>{part.text}</span>
        ) : part.type === 'add' ? (
          <ins key={i}>{part.text}</ins>
        ) : (
          <del key={i}>{part.text}</del>
        ),
      )}
    </p>
  )
}

function Card({ s, onAccept }: { s: Suggestion; onAccept: (s: Suggestion) => void }) {
  const changed = s.suggested !== s.original
  return (
    <li className="suggestion">
      {changed ? <Diff before={s.original} after={s.suggested} /> : <p className="diff">{s.original}</p>}
      <ul className="tag-list">
        {s.reasons.map((r) => (
          <li key={r} className="tag muted">
            {r}
          </li>
        ))}
      </ul>
      {changed && (
        <div className="actions">
          <button type="button" className="sm" onClick={() => onAccept(s)}>
            Accept rewrite
          </button>
        </div>
      )}
    </li>
  )
}

export function TailorView({ resume, jobText, onAccept, onGoToMatch }: Props) {
  const suggestions = useMemo(() => (jobText.trim() ? suggestBullets(resume) : []), [resume, jobText])
  const weave = useMemo(() => (jobText.trim() ? skillsToWeave(resume, jobText) : []), [resume, jobText])

  if (!jobText.trim()) {
    return (
      <div className="panel empty-state">
        <p>Paste a job on the Match tab first. Suggestions are based on that job.</p>
        <button type="button" className="ghost sm" onClick={onGoToMatch}>
          Go to Match
        </button>
      </div>
    )
  }

  return (
    <section className="panel" aria-labelledby="tailor-h">
      <div className="panel-head">
        <h2 id="tailor-h">Bullet suggestions</h2>
        <span className="tiny">
          {suggestions.length} suggestion{suggestions.length === 1 ? '' : 's'}
        </span>
      </div>
      <p className="muted small">
        HireKit only rewrites weak openers. It never invents experience: add numbers and skills yourself where they are true.
      </p>
      {weave.length > 0 && (
        <p className="small">
          <strong>Skills to work into bullets:</strong> {weave.join(', ')}. You list them, but no bullet shows them in use.
        </p>
      )}
      {suggestions.length === 0 ? (
        <p className="muted">Your bullets already use strong verbs and cover the skills in this job.</p>
      ) : (
        <ul className="suggestions">
          {suggestions.map((s) => (
            <Card key={s.id} s={s} onAccept={(one) => onAccept((r) => applySuggestion(r, one))} />
          ))}
        </ul>
      )}
    </section>
  )
}
