import { useState } from 'react'
import type { Resume } from '../lib/types'

type Tab = 'json' | 'raw'

/** Shows what the parser produced: structured JSON vs. the raw extracted text. */
export function DataPanel({ resume }: { resume: Resume }) {
  const [tab, setTab] = useState<Tab>('json')
  const [copied, setCopied] = useState(false)
  const { meta, ...data } = resume
  const text = tab === 'json' ? JSON.stringify(data, null, 2) : meta.rawText

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(text)
      setCopied(true)
      setTimeout(() => setCopied(false), 1500)
    } catch {
      setCopied(false)
    }
  }

  return (
    <section className="panel data" aria-label="Parsed data">
      <div className="tabs" role="tablist">
        <button role="tab" aria-selected={tab === 'json'} className={tab === 'json' ? 'on' : ''} onClick={() => setTab('json')}>
          Structured JSON
        </button>
        <button role="tab" aria-selected={tab === 'raw'} className={tab === 'raw' ? 'on' : ''} onClick={() => setTab('raw')}>
          Extracted text
        </button>
        <button type="button" className="link-btn push" onClick={copy}>
          {copied ? 'Copied' : 'Copy'}
        </button>
      </div>
      <pre tabIndex={0} aria-label={tab === 'json' ? 'Resume JSON' : 'Extracted text'}>
        {text}
      </pre>
    </section>
  )
}
