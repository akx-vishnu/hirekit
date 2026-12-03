import { useMemo } from 'react'
import { checkResume, score } from '../lib/report'
import type { Resume } from '../lib/types'

export function ScoreRing({ value }: { value: number }) {
  const r = 34
  const c = 2 * Math.PI * r
  const tone = value >= 80 ? 'good' : value >= 55 ? 'ok' : 'low'
  return (
    <svg className={`ring ${tone}`} width="88" height="88" viewBox="0 0 88 88" role="img" aria-label={`Resume health ${value} out of 100`}>
      <circle cx="44" cy="44" r={r} className="track" />
      <circle cx="44" cy="44" r={r} className="value" strokeDasharray={c} strokeDashoffset={c * (1 - value / 100)} />
      <text x="44" y="50" textAnchor="middle">
        {value}
      </text>
    </svg>
  )
}

export function ReportPanel({ resume }: { resume: Resume }) {
  const checks = useMemo(() => checkResume(resume), [resume])
  const value = score(checks)
  const failing = checks.filter((c) => !c.ok)
  return (
    <section className="panel report" aria-labelledby="report-h">
      <div className="report-top">
        <ScoreRing value={value} />
        <div>
          <h2 id="report-h">Resume health</h2>
          <p className="muted small">
            {failing.length === 0 ? 'Everything checks out.' : `${failing.length} thing${failing.length > 1 ? 's' : ''} to improve`}
          </p>
        </div>
      </div>
      <ul className="checks">
        {checks.map((c) => (
          <li key={c.id} className={c.ok ? 'ok' : 'fail'}>
            <span className="mark" aria-hidden>
              {c.ok ? '✓' : '!'}
            </span>
            <div>
              <span>{c.label}</span>
              {!c.ok && <small>{c.tip}</small>}
            </div>
            <span className="sr-only">{c.ok ? 'passed' : 'needs work'}</span>
          </li>
        ))}
      </ul>
    </section>
  )
}
