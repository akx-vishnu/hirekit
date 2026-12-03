import { del, get, set } from 'idb-keyval'
import type { Resume } from './types'

const KEY = 'hirekit:resume:v1'

/** Everything stays in this browser's IndexedDB; nothing is uploaded. */
export async function loadResume(): Promise<Resume | null> {
  try {
    const value = await get<Resume>(KEY)
    return isResume(value) ? value : null
  } catch {
    return null
  }
}

export async function saveResume(resume: Resume): Promise<void> {
  await set(KEY, resume)
}

export async function clearResume(): Promise<void> {
  await del(KEY)
}

export function isResume(v: unknown): v is Resume {
  if (!v || typeof v !== 'object') return false
  const r = v as Partial<Resume>
  return !!r.contact && Array.isArray(r.skills) && Array.isArray(r.experience) && Array.isArray(r.education)
}
