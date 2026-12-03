import { useRef } from 'react'
import { DataPanel } from './components/DataPanel'
import { Dropzone } from './components/Dropzone'
import { Editor } from './components/Editor'
import { ReportPanel } from './components/ReportPanel'
import { useResume, type SaveState } from './hooks/useResume'
import { downloadJson } from './lib/download'
import { ACCEPT } from './lib/extract'

const STEPS = [
  { id: 'resume', label: 'Resume', ready: true },
  { id: 'match', label: 'Match a job', ready: false },
  { id: 'tailor', label: 'Tailor', ready: false },
  { id: 'track', label: 'Tracker', ready: false },
]

const SAVE_LABEL: Record<SaveState, string> = { saved: 'Saved on this device', saving: 'Saving…', error: 'Could not save' }

export default function App() {
  const { resume, status, error, saveState, parseMs, loadFile, loadSample, patch, reset, dismissError } = useResume()
  const replaceInput = useRef<HTMLInputElement>(null)

  return (
    <>
      <a href="#main" className="skip">
        Skip to content
      </a>
      <header className="topbar">
        <div className="brand">
          <span className="logo" aria-hidden>
            H
          </span>
          HireKit
        </div>
        <nav aria-label="Steps">
          {STEPS.map((s) => (
            <span key={s.id} className={`step ${s.ready ? 'on' : ''}`} aria-current={s.id === 'resume' ? 'step' : undefined}>
              {s.label}
              {!s.ready && <em>soon</em>}
            </span>
          ))}
        </nav>
      </header>

      <main id="main">
        {status === 'loading' && (
          <div className="center" role="status">
            <span className="spinner" aria-hidden /> Loading…
          </div>
        )}

        {(status === 'empty' || (status === 'parsing' && !resume)) && (
          <Dropzone busy={status === 'parsing'} error={error} onFile={loadFile} onSample={loadSample} />
        )}

        {resume && status !== 'loading' && (
          <div className="workspace">
            <div className="toolbar">
              <div>
                <h1 className="ws-title">{resume.contact.name || 'Untitled resume'}</h1>
                <p className="muted small">
                  From <b>{resume.meta.fileName}</b>
                  {parseMs !== null && <> · parsed in {parseMs} ms</>} · <span aria-live="polite">{SAVE_LABEL[saveState]}</span>
                </p>
              </div>
              <div className="actions">
                <button type="button" className="ghost sm" onClick={() => replaceInput.current?.click()} disabled={status === 'parsing'}>
                  {status === 'parsing' ? 'Reading…' : 'Replace file'}
                </button>
                <button type="button" className="ghost sm" onClick={() => downloadJson(resume)}>
                  Export JSON
                </button>
                <button
                  type="button"
                  className="ghost sm danger"
                  onClick={() => {
                    if (confirm('Remove this resume from this device?')) void reset()
                  }}
                >
                  Start over
                </button>
              </div>
              <input
                ref={replaceInput}
                type="file"
                className="sr-only"
                tabIndex={-1}
                aria-label="Replace resume file"
                accept={`${ACCEPT},.json`}
                onChange={(e) => {
                  const f = e.target.files?.[0]
                  if (f) void loadFile(f)
                  e.target.value = ''
                }}
              />
            </div>
            {error && (
              <div className="banner" role="alert">
                {error}
                <button type="button" className="link-btn" onClick={dismissError}>
                  Dismiss
                </button>
              </div>
            )}
            <div className="cols">
              <Editor resume={resume} patch={patch} />
              <aside className="side">
                <ReportPanel resume={resume} />
                <DataPanel resume={resume} />
              </aside>
            </div>
          </div>
        )}
      </main>

      <footer>
        Built by{' '}
        <a href="https://akshajvnair-dev.vercel.app" target="_blank" rel="noreferrer">
          Akshaj V Nair
        </a>{' '}
        · <a href="https://github.com/akx-vishnu/hirekit">Source</a> · Runs entirely in your browser
      </footer>
    </>
  )
}
