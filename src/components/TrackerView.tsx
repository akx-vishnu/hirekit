import { useEffect, useState, type FormEvent } from 'react'
import { loadApplications, saveApplications } from '../lib/tracker-store'
import {
  STATUSES,
  STATUS_LABEL,
  countByStatus,
  isOverdue,
  moveApplication,
  newApplication,
  toCsv,
  type Application,
  type Status,
} from '../lib/tracker'

const today = () => new Date().toISOString().slice(0, 10)

function downloadCsv(apps: Application[]) {
  const blob = new Blob([toCsv(apps)], { type: 'text/csv;charset=utf-8' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = `hirekit-applications-${today()}.csv`
  a.click()
  setTimeout(() => URL.revokeObjectURL(url), 1000)
}

function AddForm({ onAdd }: { onAdd: (a: Application) => void }) {
  const [company, setCompany] = useState('')
  const [role, setRole] = useState('')
  const [url, setUrl] = useState('')
  const [followUp, setFollowUp] = useState('')

  const submit = (e: FormEvent) => {
    e.preventDefault()
    if (!company.trim() || !role.trim()) return
    onAdd(
      newApplication(
        {
          company: company.trim(),
          role: role.trim(),
          url: url.trim(),
          followUpOn: followUp || null,
        },
        new Date().toISOString(),
      ),
    )
    setCompany('')
    setRole('')
    setUrl('')
    setFollowUp('')
  }

  return (
    <form className="add-form panel" onSubmit={submit} aria-label="Add application">
      <label className="field">
        <span>Company</span>
        <input value={company} onChange={(e) => setCompany(e.target.value)} required />
      </label>
      <label className="field">
        <span>Role</span>
        <input value={role} onChange={(e) => setRole(e.target.value)} required />
      </label>
      <label className="field">
        <span>Job link (optional)</span>
        <input type="url" value={url} onChange={(e) => setUrl(e.target.value)} />
      </label>
      <label className="field">
        <span>Follow up on</span>
        <input type="date" value={followUp} onChange={(e) => setFollowUp(e.target.value)} />
      </label>
      <button type="submit">Add to tracker</button>
    </form>
  )
}

export function TrackerView() {
  const [apps, setApps] = useState<Application[] | null>(null)

  useEffect(() => {
    let alive = true
    void loadApplications().then((a) => {
      if (alive) setApps(a)
    })
    return () => {
      alive = false
    }
  }, [])

  const update = (next: Application[]) => {
    setApps(next)
    void saveApplications(next)
  }

  if (apps === null) return <div className="center" role="status">Loading tracker…</div>

  const counts = countByStatus(apps)
  const now = today()
  const overdue = apps.filter((a) => isOverdue(a, now)).length

  return (
    <section className="tracker" aria-labelledby="track-h">
      <div className="toolbar">
        <div>
          <h1 id="track-h" className="ws-title">
            Application tracker
          </h1>
          <p className="muted small">
            {apps.length} application{apps.length === 1 ? '' : 's'} · {overdue} follow-up{overdue === 1 ? '' : 's'} overdue · stored on this device
          </p>
        </div>
        <div className="actions">
          <button type="button" className="ghost sm" onClick={() => downloadCsv(apps)} disabled={apps.length === 0}>
            Export CSV
          </button>
        </div>
      </div>

      <AddForm onAdd={(a) => update([a, ...apps])} />

      {apps.length === 0 ? (
        <p className="muted empty-state">No applications yet. Add one above; they stay on this device.</p>
      ) : (
        <div className="board">
          {STATUSES.map((status) => (
            <Column
              key={status}
              status={status}
              count={counts[status]}
              apps={apps.filter((a) => a.status === status)}
              today={now}
              onMove={(id, to) => update(moveApplication(apps, id, to, new Date().toISOString()))}
              onRemove={(id) => update(apps.filter((a) => a.id !== id))}
            />
          ))}
        </div>
      )}
    </section>
  )
}

function Column(props: {
  status: Status
  count: number
  apps: Application[]
  today: string
  onMove: (id: string, to: Status) => void
  onRemove: (id: string) => void
}) {
  const { status, count, apps, today: now, onMove, onRemove } = props
  return (
    <div className="column" aria-labelledby={`col-${status}`}>
      <h2 id={`col-${status}`}>
        {STATUS_LABEL[status]} <span className="count">{count}</span>
      </h2>
      {apps.map((a) => (
        <article key={a.id} className="card-app">
          <h3>{a.role}</h3>
          <p className="muted small">{a.company}</p>
          <p className="tiny">Applied {a.appliedOn}</p>
          {a.followUpOn && (
            <p className={`tiny ${isOverdue(a, now) ? 'overdue' : ''}`}>
              {isOverdue(a, now) ? 'Overdue follow-up' : 'Follow up'} · {a.followUpOn}
            </p>
          )}
          {a.url && (
            <p className="tiny">
              <a href={a.url} target="_blank" rel="noreferrer noopener">
                Job link
              </a>
            </p>
          )}
          <div className="card-foot">
            <label className="sr-only" htmlFor={`st-${a.id}`}>
              Status for {a.role} at {a.company}
            </label>
            <select id={`st-${a.id}`} value={a.status} onChange={(e) => onMove(a.id, e.target.value as Status)}>
              {STATUSES.map((s) => (
                <option key={s} value={s}>
                  {STATUS_LABEL[s]}
                </option>
              ))}
            </select>
            <button type="button" className="ghost sm danger" onClick={() => onRemove(a.id)} aria-label={`Remove ${a.role} at ${a.company}`}>
              Remove
            </button>
          </div>
        </article>
      ))}
    </div>
  )
}
