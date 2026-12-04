import { get, set } from 'idb-keyval'
import type { Application } from './tracker'

const KEY = 'hirekit:applications:v1'

/** Applications stay in this browser's IndexedDB, like the resume. */
export async function loadApplications(): Promise<Application[]> {
  try {
    const value = await get<unknown>(KEY)
    return Array.isArray(value) ? (value as Application[]) : []
  } catch {
    return []
  }
}

export async function saveApplications(apps: Application[]): Promise<void> {
  await set(KEY, apps)
}
