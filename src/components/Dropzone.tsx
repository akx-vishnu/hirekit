import { useRef, useState, type DragEvent } from 'react'
import { ACCEPT } from '../lib/extract'

interface Props {
  busy: boolean
  error: string | null
  onFile: (file: File) => void
  onSample: () => void
}

export function Dropzone({ busy, error, onFile, onSample }: Props) {
  const input = useRef<HTMLInputElement>(null)
  const [over, setOver] = useState(false)

  const onDrop = (e: DragEvent) => {
    e.preventDefault()
    setOver(false)
    const file = e.dataTransfer.files[0]
    if (file) onFile(file)
  }

  return (
    <div className="landing">
      <p className="eyebrow">HireKit · step 1 of 4</p>
      <h1>
        Your resume, <span className="grad">understood.</span>
      </h1>
      <p className="sub">
        Drop a PDF or DOCX. HireKit turns it into clean, structured data you can edit, then (next) matches it to job
        descriptions and tailors it with an on-device AI model.
      </p>

      <div
        className={`drop ${over ? 'over' : ''} ${busy ? 'busy' : ''}`}
        onDragOver={(e) => {
          e.preventDefault()
          setOver(true)
        }}
        onDragLeave={() => setOver(false)}
        onDrop={onDrop}
      >
        {busy ? (
          <div className="parsing" role="status">
            <span className="spinner" aria-hidden />
            Reading your resume…
          </div>
        ) : (
          <>
            <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden>
              <path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z" />
              <path d="M14 3v5h5M12 18v-6M9 15l3-3 3 3" />
            </svg>
            <p>
              <b>Drag your resume here</b>
              <span className="muted"> or </span>
            </p>
            <div className="actions">
              <button type="button" onClick={() => input.current?.click()}>
                Choose file
              </button>
              <button type="button" className="ghost" onClick={onSample}>
                Try a sample resume
              </button>
            </div>
            <p className="tiny">PDF, DOCX, TXT or a HireKit .json export · up to 5 MB</p>
          </>
        )}
        <input
          ref={input}
          type="file"
          accept={`${ACCEPT},.json,application/json`}
          className="sr-only"
          aria-label="Upload resume"
          tabIndex={-1}
          onChange={(e) => {
            const f = e.target.files?.[0]
            if (f) onFile(f)
            e.target.value = ''
          }}
        />
      </div>
      {error && (
        <p className="error" role="alert">
          {error}
        </p>
      )}

      <ul className="promises">
        <li>
          <b>100% in your browser</b>
          <span>Your file never leaves this device. No sign-up, no server.</span>
        </li>
        <li>
          <b>Layout-aware parsing</b>
          <span>Reads columns, right-aligned dates and wrapped bullets.</span>
        </li>
        <li>
          <b>Instant health check</b>
          <span>Quantified bullets, action verbs, missing fields.</span>
        </li>
      </ul>
    </div>
  )
}
