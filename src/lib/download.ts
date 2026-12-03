import type { Resume } from './types'

/** Save the resume as a HireKit JSON file (re-importable). */
export function downloadJson(resume: Resume) {
  const blob = new Blob([JSON.stringify(resume, null, 2)], { type: 'application/json' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  const base = resume.contact.name.trim().replace(/\s+/g, '_') || 'resume'
  a.href = url
  a.download = `${base}.hirekit.json`
  a.click()
  setTimeout(() => URL.revokeObjectURL(url), 1000)
}
