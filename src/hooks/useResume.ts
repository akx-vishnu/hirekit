import { useCallback, useEffect, useRef, useState } from 'react'
import { errorMessage, resumeFromFile, sampleResume } from '../lib/load'
import { clearResume, loadResume, saveResume } from '../lib/storage'
import type { Resume } from '../lib/types'

export type Status = 'loading' | 'empty' | 'parsing' | 'ready'
export type SaveState = 'saved' | 'saving' | 'error'

const SAVE_DELAY = 400

/** Owns the resume: restore from IndexedDB, parse uploads, autosave edits. */
export function useResume() {
  const [resume, setResume] = useState<Resume | null>(null)
  const [status, setStatus] = useState<Status>('loading')
  const [error, setError] = useState<string | null>(null)
  const [saveState, setSaveState] = useState<SaveState>('saved')
  const [parseMs, setParseMs] = useState<number | null>(null)
  const timer = useRef<number | undefined>(undefined)

  useEffect(() => {
    let alive = true
    loadResume().then((r) => {
      if (!alive) return
      setResume(r)
      setStatus(r ? 'ready' : 'empty')
    })
    return () => {
      alive = false
    }
  }, [])

  const persist = useCallback((r: Resume) => {
    setSaveState('saving')
    window.clearTimeout(timer.current)
    timer.current = window.setTimeout(() => {
      saveResume(r).then(
        () => setSaveState('saved'),
        () => setSaveState('error'),
      )
    }, SAVE_DELAY)
  }, [])

  const accept = useCallback(
    (r: Resume) => {
      setResume(r)
      setStatus('ready')
      setError(null)
      persist(r)
    },
    [persist],
  )

  const run = useCallback(
    async (load: () => Promise<Resume>) => {
      setStatus('parsing')
      setError(null)
      try {
        const t0 = performance.now()
        const r = await load()
        setParseMs(Math.round(performance.now() - t0))
        accept(r)
      } catch (err) {
        console.warn('HireKit: could not load resume', err)
        setError(errorMessage(err))
        setStatus(resume ? 'ready' : 'empty')
      }
    },
    [accept, resume],
  )

  const patch = useCallback(
    (fn: (r: Resume) => Resume) => {
      setResume((prev) => {
        if (!prev) return prev
        const next = fn(prev)
        persist(next)
        return next
      })
    },
    [persist],
  )

  const reset = useCallback(async () => {
    window.clearTimeout(timer.current)
    await clearResume()
    setResume(null)
    setError(null)
    setParseMs(null)
    setStatus('empty')
  }, [])

  return {
    resume,
    status,
    error,
    saveState,
    parseMs,
    loadFile: (f: File) => run(() => resumeFromFile(f)),
    loadSample: () => run(sampleResume),
    patch,
    reset,
    dismissError: () => setError(null),
  }
}
