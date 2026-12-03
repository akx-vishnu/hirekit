import type { Education, Experience, Project, TextLine } from '../types'
import { toBlocks } from './bullets'
import { extractDates, hasDate } from './dates'
import { splitSkills } from './skills'

/** Split "A – B", "A | B", "A, at B" style headers into parts. */
export function splitHead(text: string): string[] {
  const parts = text
    .split(/\t|\s+[–—|]\s+|\s+-\s+|\s+@\s+/)
    .map((s) => s.trim())
    .filter(Boolean)
  // "Engineer at Acme": only when nothing else separated the title from the company.
  if (parts.length === 1) return parts[0].split(/\s+at\s+(?=[A-Z])/).map((s) => s.trim())
  return parts
}

const looksLikeTechList = (s: string) => {
  const items = splitSkills(s)
  return items.length >= 2 && items.every((i) => i.split(' ').length <= 3)
}

export function parseExperience(lines: TextLine[], newId: () => string): Experience[] {
  return toBlocks(lines, hasDate)
    .filter((b) => b.head.length > 0 || b.bullets.length > 0)
    .map((block) => {
      const head = [...block.head]
      let dates = null
      for (let i = 0; i < head.length && !dates; i++) {
        const r = extractDates(head[i])
        if (r.dates) {
          dates = r.dates
          head[i] = r.rest
        }
      }
      const [first = '', ...more] = head.filter(Boolean)
      const parts = splitHead(first)
      const title = parts[0] ?? ''
      let company = parts.slice(1).join(', ')
      let location = ''
      if (!company && more.length) company = more.shift()!
      if (more.length) location = more.join(', ')
      return { id: newId(), title, company, location: location.replace(/\t/g, ', '), dates, bullets: block.bullets }
    })
}

export function parseProjects(lines: TextLine[], newId: () => string): Project[] {
  return toBlocks(lines, (t) => t.includes('\t'))
    .filter((b) => b.head.length > 0 || b.bullets.length > 0)
    .map((block) => {
      const head = block.head.map((h) => extractDates(h).rest)
      const segments = head.flatMap((h) => h.split('\t'))
      let tech: string[] = []
      const rest: string[] = []
      for (const seg of segments) {
        const label = /^(tech(nologies| stack)?|stack|built with|tools)\s*:\s*(.+)$/i.exec(seg)
        if (label) tech.push(...splitSkills(label[3]))
        else if (rest.length > 0 && looksLikeTechList(seg)) tech.push(...splitSkills(seg))
        else rest.push(seg)
      }
      const bullets: string[] = []
      for (const b of block.bullets) {
        const label = /^(tech(nologies| stack)?|stack|built with|tools)\s*:\s*(.+)$/i.exec(b)
        if (label) tech.push(...splitSkills(label[3]))
        else bullets.push(b)
      }
      const [nameLine = '', ...descLines] = rest
      const [name = '', ...desc] = nameLine.split(/\s+[–—|:]\s+|\s+-\s+/)
      tech = [...new Set(tech)]
      return {
        id: newId(),
        name: name.trim(),
        description: [desc.join(' – '), ...descLines].filter(Boolean).join(' · '),
        tech,
        bullets,
      }
    })
}

export function parseEducation(lines: TextLine[], newId: () => string): Education[] {
  return toBlocks(lines, hasDate)
    .filter((b) => b.head.length > 0)
    .map((block) => {
      const head = [...block.head]
      let dates = null
      for (let i = 0; i < head.length && !dates; i++) {
        const r = extractDates(head[i])
        if (r.dates) {
          dates = r.dates
          head[i] = r.rest
        }
      }
      const [first = '', second = '', ...more] = head.filter(Boolean)
      const [degree = '', ...details] = first.split(/\t|\s+[–—]\s+|\s+-\s+/)
      return {
        id: newId(),
        degree: degree.trim(),
        school: second.replace(/\t/g, ', '),
        details: [...details, ...more, ...block.bullets].map((d) => d.trim()).filter(Boolean).join(' · '),
        dates,
      }
    })
}
