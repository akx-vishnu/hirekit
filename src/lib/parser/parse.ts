import type { ExtraSection, Resume, TextLine } from '../types'
import { stripBullet, isBullet } from './bullets'
import { parseContact } from './contact'
import { parseEducation, parseExperience, parseProjects } from './entries'
import { splitSections } from './sections'
import { mergeWrapped, parseSkills, splitSkills } from './skills'

export type IdFactory = () => string

export const sequentialIds = (prefix = 'id'): IdFactory => {
  let n = 0
  return () => `${prefix}-${++n}`
}

const randomIds: IdFactory = () => crypto.randomUUID().slice(0, 8)

/** Turn extracted text lines into a structured resume. Pure: same lines in, same resume out (given ids). */
export function parseResume(
  lines: TextLine[],
  fileName: string,
  newId: IdFactory = randomIds,
  now: Date = new Date(),
): Resume {
  const sections = splitSections(lines)
  const { contact, leftover } = parseContact(sections[0].lines)
  if (leftover.length) contact.location = [contact.location, ...leftover].filter(Boolean).join(' · ')

  const resume: Resume = {
    contact,
    summary: '',
    skills: [],
    experience: [],
    projects: [],
    education: [],
    extras: [],
    meta: { fileName, parsedAt: now.toISOString(), rawText: lines.map((l) => l.text.replace(/\t/g, '    ')).join('\n') },
  }

  for (const section of sections.slice(1)) {
    switch (section.kind) {
      case 'summary':
        resume.summary = [resume.summary, joinWrapped(section.lines.map((l) => stripBullet(l.text)))]
          .filter(Boolean)
          .join('\n\n')
        break
      case 'skills':
        resume.skills.push(...parseSkills(section.lines, newId))
        break
      case 'experience':
        resume.experience.push(...parseExperience(section.lines, newId))
        break
      case 'projects':
        resume.projects.push(...parseProjects(section.lines, newId))
        break
      case 'education':
        resume.education.push(...parseEducation(section.lines, newId))
        break
      default:
        resume.extras.push(parseExtra(section.title, section.lines, newId))
    }
  }
  resume.extras = resume.extras.filter((e) => e.items.length > 0)
  return resume
}

function parseExtra(title: string, lines: TextLine[], newId: IdFactory): ExtraSection {
  const texts = lines.map((l) => l.text)
  let items: string[]
  if (texts.length === 1 && !isBullet(texts[0])) items = splitSkills(texts[0])
  else {
    const merged: string[] = []
    for (const t of texts) {
      if (isBullet(t)) merged.push(stripBullet(t))
      else merged.push(...mergeWrapped([...(merged.length ? [merged.pop()!] : []), t]))
    }
    items = merged.map((t) => t.replace(/\t/g, ' · '))
  }
  return { id: newId(), title, items }
}

/** Join wrapped prose lines, healing words hyphenated across a line break ("real-" + "world"). */
export function joinWrapped(texts: string[]): string {
  return texts.reduce((acc, t) => (!acc ? t : /\w-$/.test(acc) ? acc + t : `${acc} ${t}`), '')
}
