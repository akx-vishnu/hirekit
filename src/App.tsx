import { useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { AtsDoc } from './components/AtsDoc'
import { DataPanel } from './components/DataPanel'
import { Dropzone } from './components/Dropzone'
import { Editor } from './components/Editor'
import { MatchView } from './components/MatchView'
import { ReportPanel } from './components/ReportPanel'
import { TailorView } from './components/TailorView'
import { TrackerView } from './components/TrackerView'
import { useResume, type SaveState } from './hooks/useResume'
import { downloadJson } from './lib/download'
import { ACCEPT } from './lib/extract'

type Tab = 'resume' | 'match' | 'tailor' | 'track'

const STEPS: Array<{ id: Tab; label: string }> = [
  { id: 'resume', label: 'Resume' },
  { id: 'match', label: 'Match a job' },
  { id: 'tailor', label: 'Tailor' },
  { id: 'track', label: 'Tracker' },
]

const SAVE_LABEL: Record<SaveState, string> = { saved: 'Saved on this device', saving: 'Saving…', error: 'Could not save' }

export default function App() {
  const { resume, status, error, saveState, parseMs, loadFile, loadSample, patch, reset, dismissError } = useResume()
  const replaceInput = useRef<HTMLInputElement>(null)
  const [tab, setTab] = useState<Tab>('resume')
  const [jobText, setJobText] = useState('')
  const needsResume = !resume && status !== 'loading' && (tab === 'match' || tab === 'tailor')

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
            <button
              key={s.id}
              type="button"
              className={`step ${tab === s.id ? 'on' : ''}`}
              aria-current={tab === s.id ? 'page' : undefined}
              onClick={() => setTab(s.id)}
            >
              {s.label}
            </button>
          ))}
        </nav>
      </header>

      <main id="main">
        {status === 'loading' && (
          <div className="center" role="status">
            <span className="spinner" aria-hidden /> Loading…
          </div>
        )}

        {tab === 'track' && <TrackerView />}

        {needsResume && (
          <div className="panel empty-state">
            <p>Upload or load a resume first. Matching and tailoring use your resume.</p>
            <button type="button" className="ghost sm" onClick={() => setTab('resume')}>
              Go to Resume
            </button>
          </div>
        )}

        {tab !== 'track' && (status === 'empty' || (status === 'parsing' && !resume)) && tab === 'resume' && (
          <Dropzone busy={status === 'parsing'} error={error} onFile={loadFile} onSample={loadSample} />
        )}

        {resume && status !== 'loading' && tab === 'match' && (
          <div className="workspace">
            <MatchView resume={resume} jobText={jobText} onJobText={setJobText} onTailor={() => setTab('tailor')} />
          </div>
        )}

        {resume && status !== 'loading' && tab === 'tailor' && (
          <div className="workspace">
            <TailorView resume={resume} jobText={jobText} onAccept={patch} onGoToMatch={() => setTab('match')} />
          </div>
        )}

        {resume && status !== 'loading' && tab === 'resume' && (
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
                <button type="button" className="ghost sm" onClick={() => window.print()}>
                  Export ATS PDF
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

      {resume && createPortal(<AtsDoc resume={resume} />, document.body)}

      <footer>
        Built by <a href="https://akshajvnair.vercel.app" target="_blank" rel="noreferrer">Akshaj V Nair</a> ·{' '}<a href="https://github.com/akx-vishnu" target="_blank" rel="noreferrer" aria-label="akx-vishnu on GitHub"><svg viewBox="0 0 16 16" width="14" height="14" fill="currentColor" aria-hidden="true" style={{ verticalAlign: '-2px' }}><path d="M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82.64-.18 1.32-.27 2-.27.68 0 1.36.09 2 .27 1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.013 8.013 0 0016 8c0-4.42-3.58-8-8-8z" /></svg> akx-vishnu</a>{' '}
        · <a href="https://github.com/akx-vishnu/hirekit">Source</a> · Runs entirely in your browser
      </footer>
    </>
  )
}
