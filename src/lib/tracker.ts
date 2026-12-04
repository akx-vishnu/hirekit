export const STATUSES = ['saved', 'applied', 'interview', 'offer', 'rejected'] as const
export type Status = (typeof STATUSES)[number]

export const STATUS_LABEL: Record<Status, string> = {
  saved: 'Saved',
  applied: 'Applied',
  interview: 'Interviewing',
  offer: 'Offer',
  rejected: 'Closed',
}

export interface Application {
  id: string
  company: string
  role: string
  url: string
  status: Status
  /** ISO date (YYYY-MM-DD) the application was made or saved. */
  appliedOn: string
  /** ISO date for the next follow-up, or null. */
  followUpOn: string | null
  notes: string
  updatedAt: string
}

/** Statuses where a follow-up reminder no longer applies. */
const DONE: Status[] = ['offer', 'rejected']

export function isOverdue(app: Application, today: string): boolean {
  return app.followUpOn !== null && app.followUpOn < today && !DONE.includes(app.status)
}

export function moveApplication(apps: Application[], id: string, status: Status, now: string): Application[] {
  return apps.map((a) => (a.id === id && a.status !== status ? { ...a, status, updatedAt: now } : a))
}

export function countByStatus(apps: Application[]): Record<Status, number> {
  const counts = Object.fromEntries(STATUSES.map((s) => [s, 0])) as Record<Status, number>
  for (const a of apps) counts[a.status]++
  return counts
}

/** Escape one CSV cell: quote when needed and double any quotes. Guards against spreadsheet formula injection. */
export function csvCell(value: string): string {
  const safe = /^[=+\-@\t\r]/.test(value) ? `'${value}` : value
  return /[",\r\n]/.test(safe) ? `"${safe.replace(/"/g, '""')}"` : safe
}

export function toCsv(apps: Application[]): string {
  const header = ['Company', 'Role', 'Status', 'Applied on', 'Follow up on', 'URL', 'Notes']
  const rows = apps.map((a) => [a.company, a.role, STATUS_LABEL[a.status], a.appliedOn, a.followUpOn ?? '', a.url, a.notes])
  return [header, ...rows].map((r) => r.map(csvCell).join(',')).join('\r\n') + '\r\n'
}

export function newApplication(input: Pick<Application, 'company' | 'role'> & Partial<Application>, now: string): Application {
  return {
    id: crypto.randomUUID().slice(0, 8),
    url: '',
    status: 'saved',
    appliedOn: now.slice(0, 10),
    followUpOn: null,
    notes: '',
    updatedAt: now,
    ...input,
  }
}
