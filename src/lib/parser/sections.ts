import type { SectionKind, TextLine } from '../types'

const KEYWORDS: [SectionKind, RegExp][] = [
  ['summary', /^(professional |career )?(summary|profile|objective|about( me)?)$/],
  ['skills', /^(technical |core |key )?(skills|competencies|technologies|tech stack|skills (and|&) (tools|technologies))$/],
  ['experience', /^(work |professional |relevant )?(experience|employment( history)?|work history|internships?)$/],
  ['projects', /^(personal |academic |key |selected )?projects$/],
  ['education', /^(education|academics?|academic background|qualifications?)( (and|&) .+)?$/],
]

const EXTRA = /^(certifications?|certificates|licenses?.*|publications?|research.*|awards?.*|achievements?|honou?rs.*|languages|interests|hobbies|volunteer(ing)?.*|activities|extracurricular.*|courses|coursework|references|leadership)$/

export interface Section {
  kind: SectionKind | 'header'
  title: string
  lines: TextLine[]
}

/** Classify a line as a section heading. Returns the kind, or null for body text. */
export function headingKind(line: TextLine, bodySize: number): SectionKind | null {
  const text = line.text.replace(/\t.*/, '').replace(/[:|•]+$/, '').trim()
  if (!text || text.length > 40 || text.split(/\s+/).length > 5) return null
  const key = text.toLowerCase().replace(/\s+/g, ' ')
  const looksLikeHeading =
    line.size > bodySize + 0.5 || line.bold || (text === text.toUpperCase() && /[A-Z]/.test(text))
  for (const [kind, re] of KEYWORDS) if (re.test(key)) return kind
  if (EXTRA.test(key) && looksLikeHeading) return 'extra'
  return null
}

/** The most common font size: the body text size. */
export function bodySize(lines: TextLine[]): number {
  const counts = new Map<number, number>()
  for (const l of lines) counts.set(l.size, (counts.get(l.size) ?? 0) + l.text.length)
  let best = 10
  let max = -1
  for (const [size, n] of counts) if (n > max) [best, max] = [size, n]
  return best
}

/** Split lines into a header block (contact info) followed by titled sections. */
export function splitSections(lines: TextLine[]): Section[] {
  const body = bodySize(lines)
  const sections: Section[] = [{ kind: 'header', title: '', lines: [] }]
  for (const line of lines) {
    const kind = headingKind(line, body)
    if (kind) {
      const title = line.text.replace(/\t.*/, '').replace(/:$/, '').trim()
      sections.push({ kind, title: toTitle(title), lines: [] })
    } else {
      sections[sections.length - 1].lines.push(line)
    }
  }
  return sections
}

export function toTitle(text: string): string {
  if (text !== text.toUpperCase()) return text
  return text.toLowerCase().replace(/(^|[\s&/-])([a-z])/g, (_, p: string, c: string) => p + c.toUpperCase())
}
