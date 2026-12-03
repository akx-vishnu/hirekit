import type { SkillGroup, TextLine } from '../types'
import { stripBullet } from './bullets'
import { splitTop } from './split'

const LABEL = /^([A-Za-z][\w &/+().-]{1,40}?)\s*:\s*(.+)$/
const SEPS = ',·•|;\t'
const GENERAL = 'Skills'
const DANGLING = /\s(to|and|of|with|for|in|on|the|a|an)$/i

export function splitSkills(text: string): string[] {
  return splitTop(text, SEPS)
    .map((s) => s.replace(/\.$/, '').trim())
    .filter((s) => s.length > 0 && s.length <= 60)
}

/** Re-join lines that wrapped mid-list (previous ends with a separator, or next starts lowercase). */
export function mergeWrapped(texts: string[]): string[] {
  const out: string[] = []
  for (const text of texts) {
    const prev = out[out.length - 1]
    const wrapped = prev !== undefined && !LABEL.test(text) && (/[,·•|;&-]$/.test(prev) || DANGLING.test(prev) || /^[a-z]/.test(text))
    if (wrapped) out[out.length - 1] = prev.endsWith('-') ? prev + text : `${prev} ${text}`
    else out.push(text)
  }
  return out
}

/** Parse "Category: a, b, c" lines into groups; unlabelled lines go to a general group. */
export function parseSkills(lines: TextLine[], newId: () => string): SkillGroup[] {
  const groups: SkillGroup[] = []
  const add = (category: string, text: string) => {
    let group = groups.find((g) => g.category.toLowerCase() === category.toLowerCase())
    if (!group) groups.push((group = { id: newId(), category, skills: [] }))
    for (const s of splitSkills(text)) if (!group.skills.includes(s)) group.skills.push(s)
  }
  for (const text of mergeWrapped(lines.map((l) => stripBullet(l.text)))) {
    const m = LABEL.exec(text)
    if (m) add(m[1].trim(), m[2])
    else add(GENERAL, text)
  }
  return groups.filter((g) => g.skills.length > 0)
}
