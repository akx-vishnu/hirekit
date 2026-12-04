import { allBullets } from './report'
import { extractSkills } from './match/skills'
import type { Resume } from './types'

export interface Suggestion {
  id: string
  /** Where the bullet lives, so the UI can show context and apply the change. */
  section: 'experience' | 'projects'
  itemId: string
  index: number
  original: string
  /** Rewritten bullet. Equal to `original` when the suggestion is advice only. */
  suggested: string
  /** Human-readable reasons, shown as chips. */
  reasons: string[]
}

export type DiffPart = { type: 'same' | 'add' | 'del'; text: string }

/** Weak openers and a stronger action verb to replace them. Order matters: first match wins. */
const OPENERS: Array<[RegExp, string]> = [
  [/^responsible for\s+/i, 'Owned '],
  [/^in charge of\s+/i, 'Led '],
  [/^(worked on|work on)\s+/i, 'Developed '],
  [/^helped?( with)?\s+/i, 'Supported '],
  [/^assisted( with| in)?\s+/i, 'Supported '],
  [/^involved in\s+/i, 'Contributed to '],
  [/^participated in\s+/i, 'Contributed to '],
  [/^(handled|handle)\s+/i, 'Managed '],
]

const METRIC = /\d|%|\b(one|two|three|four|five|ten|hundred|thousand|million)\b/i

function capitalise(s: string): string {
  return s.charAt(0).toUpperCase() + s.slice(1)
}

/** Rewrite a weak opener to an action verb. Returns the text unchanged when no opener matches. */
export function strengthenOpener(text: string): string {
  for (const [re, verb] of OPENERS) {
    if (re.test(text)) return capitalise(verb + text.replace(re, ''))
  }
  return text
}

/**
 * Suggest bullet edits for a job. Only rewrites weak openers. Other advice
 * (add a number, mention a matching skill) is returned as reasons without
 * changing the text, so the candidate never invents experience.
 */
export function suggestBullets(resume: Resume): Suggestion[] {
  const out: Suggestion[] = []
  const sources: Array<{ section: Suggestion['section']; itemId: string; bullets: string[] }> = [
    ...resume.experience.map((e) => ({ section: 'experience' as const, itemId: e.id, bullets: e.bullets })),
    ...resume.projects.map((p) => ({ section: 'projects' as const, itemId: p.id, bullets: p.bullets })),
  ]

  for (const src of sources) {
    src.bullets.forEach((original, index) => {
      const suggested = strengthenOpener(original)
      const reasons: string[] = []
      if (suggested !== original) reasons.push('Stronger action verb')
      if (!METRIC.test(original)) reasons.push('Add a number: %, scale, time saved or users')
      if (reasons.length === 0) return
      out.push({
        id: `${src.itemId}:${index}`,
        section: src.section,
        itemId: src.itemId,
        index,
        original,
        suggested,
        reasons,
      })
    })
  }
  return out
}

/** Word-level diff between two strings using a longest-common-subsequence table. */
export function diffWords(before: string, after: string): DiffPart[] {
  const a = before.split(/(\s+)/).filter((t) => t !== '')
  const b = after.split(/(\s+)/).filter((t) => t !== '')
  const n = a.length
  const m = b.length
  const lcs: number[][] = Array.from({ length: n + 1 }, () => new Array<number>(m + 1).fill(0))
  for (let i = n - 1; i >= 0; i--) {
    for (let j = m - 1; j >= 0; j--) {
      lcs[i][j] = a[i] === b[j] ? lcs[i + 1][j + 1] + 1 : Math.max(lcs[i + 1][j], lcs[i][j + 1])
    }
  }

  const parts: DiffPart[] = []
  const push = (type: DiffPart['type'], text: string) => {
    const last = parts[parts.length - 1]
    if (last && last.type === type) last.text += text
    else parts.push({ type, text })
  }
  let i = 0
  let j = 0
  while (i < n && j < m) {
    if (a[i] === b[j]) {
      push('same', a[i])
      i++
      j++
    } else if (lcs[i + 1][j] >= lcs[i][j + 1]) {
      push('del', a[i])
      i++
    } else {
      push('add', b[j])
      j++
    }
  }
  while (i < n) push('del', a[i++])
  while (j < m) push('add', b[j++])
  return parts
}

/**
 * Job skills the resume lists in its skills section but no bullet names.
 * Shown as one panel-level tip, since a per-bullet guess would be noisy.
 */
export function skillsToWeave(resume: Resume, jobText: string): string[] {
  const job = new Set(extractSkills(jobText))
  const listed = extractSkills(resume.skills.flatMap((g) => g.skills).join('\n'))
  const inBullets = new Set(extractSkills(allBullets(resume).join('\n')))
  return listed.filter((s) => job.has(s) && !inBullets.has(s))
}

/** Apply one accepted suggestion to a copy of the resume. */
export function applySuggestion(resume: Resume, s: Suggestion): Resume {
  const edit = (bullets: string[]) => bullets.map((b, i) => (i === s.index ? s.suggested : b))
  if (s.section === 'experience') {
    return { ...resume, experience: resume.experience.map((e) => (e.id === s.itemId ? { ...e, bullets: edit(e.bullets) } : e)) }
  }
  return { ...resume, projects: resume.projects.map((p) => (p.id === s.itemId ? { ...p, bullets: edit(p.bullets) } : p)) }
}
