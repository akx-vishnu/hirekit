import { describe, expect, it } from 'vitest'
import sample from '../../data/sample-resume.json'
import { parseResume, sequentialIds } from '../parser/parse'
import { checkResume, score } from '../report'
import { isResume } from '../storage'
import type { TextLine } from '../types'

const parse = () => parseResume(sample as TextLine[], 'sample.pdf', sequentialIds(), new Date(0))

describe('parseResume (golden: sample resume)', () => {
  const r = parse()

  it('reads the contact block', () => {
    expect(r.contact.name).toBe('Akshaj V Nair')
    expect(r.contact.email).toBe('akshajvnair.dev@gmail.com')
    expect(r.contact.links.map((l) => l.label)).toEqual(['LinkedIn', 'GitHub', 'Website'])
    expect(r.contact.location).toMatch(/^Kochi, India/)
  })

  it('finds every section', () => {
    expect(r.summary).toMatch(/real-world projects\.$/)
    expect(r.skills).toHaveLength(9)
    expect(r.projects.map((p) => p.name)).toEqual(['EcoScan AI', 'RTS Fleet Manager', 'AbsoluteMinds'])
    expect(r.experience.map((e) => e.title)).toEqual([
      'Associate CS Internet (HR Operations)',
      'Python Programming Intern',
      'Cybersecurity Intern',
      'Data Entry Operator (Part-time)',
    ])
    expect(r.education.map((e) => e.degree)).toEqual(['B.Sc. Computer Science', 'Class XII', 'Class X'])
    expect(r.extras.map((e) => e.title)).toEqual(['Research & Publications', 'Certifications', 'Languages'])
  })

  it('rejoins wrapped bullets', () => {
    expect(r.projects[1].bullets).toHaveLength(2)
    expect(r.projects[1].bullets[0]).toMatch(/via Socket\.IO WebSockets/)
    expect(r.experience[0].dates?.current).toBe(true)
  })

  it('is deterministic for the same ids and clock', () => {
    expect(parse()).toEqual(r)
    expect(isResume(r)).toBe(true)
  })
})

describe('checkResume', () => {
  it('flags the missing phone in the sample and scores it', () => {
    const checks = checkResume(parse())
    expect(checks.find((c) => c.id === 'phone')?.ok).toBe(false)
    expect(checks.find((c) => c.id === 'experience')?.ok).toBe(true)
    const s = score(checks)
    expect(s).toBeGreaterThan(60)
    expect(s).toBeLessThan(100)
  })

  it('scores an empty resume at zero-ish', () => {
    const empty = parseResume([], 'x', sequentialIds(), new Date(0))
    expect(score(checkResume(empty))).toBeLessThan(20)
    expect(isResume(null)).toBe(false)
  })
})
