import { describe, expect, it } from 'vitest'
import { applySuggestion, diffWords, skillsToWeave, strengthenOpener, suggestBullets } from '../tailor'
import type { Resume } from '../types'

function resume(bullets: string[], skills: string[] = []): Resume {
  return {
    contact: { name: 'Test Person', headline: '', email: 'a@b.co', phone: '', location: '', links: [] },
    summary: '',
    skills: skills.length ? [{ id: 'g', category: 'Core', skills }] : [],
    experience: [{ id: 'e1', title: 'Engineer', company: 'Co', location: '', dates: null, bullets }],
    projects: [],
    education: [],
    extras: [],
    meta: { fileName: 'x.pdf', parsedAt: '2026-01-01T00:00:00.000Z', rawText: '' },
  }
}

describe('strengthenOpener', () => {
  it('replaces weak openers with action verbs', () => {
    expect(strengthenOpener('Responsible for payroll checks')).toBe('Owned payroll checks')
    expect(strengthenOpener('worked on the API')).toBe('Developed the API')
    expect(strengthenOpener('Helped with onboarding')).toBe('Supported onboarding')
    expect(strengthenOpener('Assisted in releases')).toBe('Supported releases')
  })

  it('leaves strong bullets unchanged', () => {
    expect(strengthenOpener('Shipped a realtime fleet map')).toBe('Shipped a realtime fleet map')
  })
})

describe('suggestBullets', () => {
  it('suggests a verb change and a metric prompt for a weak bullet', () => {
    const [s] = suggestBullets(resume(['Responsible for the API']))
    expect(s.original).toBe('Responsible for the API')
    expect(s.suggested).toBe('Owned the API')
    expect(s.reasons).toContain('Stronger action verb')
    expect(s.reasons.some((r) => r.startsWith('Add a number'))).toBe(true)
  })

  it('never changes text for advice-only suggestions', () => {
    const [s] = suggestBullets(resume(['Built a fleet map with 60 drivers']))
    expect(s).toBeUndefined()
  })

  it('does not guess per-bullet skill mentions', () => {
    const [s] = suggestBullets(resume(['Built a fleet map with 60 drivers'], ['Docker', 'React']))
    expect(s).toBeUndefined()
  })
})

describe('skillsToWeave', () => {
  it('lists job skills that are listed but never named in a bullet', () => {
    const r = resume(['Shipped a React dashboard'], ['Docker', 'React', 'Python'])
    expect(skillsToWeave(r, 'Docker, React and Python')).toEqual(['Python', 'Docker'])
  })

  it('returns nothing when the job asks for no listed skill', () => {
    expect(skillsToWeave(resume(['x'], ['Docker']), 'Java only')).toEqual([])
  })
})

describe('applySuggestion', () => {
  it('replaces only the targeted bullet and leaves the input untouched', () => {
    const r = resume(['Responsible for the API', 'Built a thing with 5 people'])
    const [s] = suggestBullets(r)
    const next = applySuggestion(r, s)
    expect(next.experience[0].bullets).toEqual(['Owned the API', 'Built a thing with 5 people'])
    expect(r.experience[0].bullets[0]).toBe('Responsible for the API')
  })
})

describe('diffWords', () => {
  it('marks removed and added words around shared text', () => {
    expect(diffWords('Responsible for the API', 'Owned the API')).toEqual([
      { type: 'del', text: 'Responsible for' },
      { type: 'add', text: 'Owned' },
      { type: 'same', text: ' the API' },
    ])
  })

  it('returns a single same-part for identical text', () => {
    expect(diffWords('a b', 'a b')).toEqual([{ type: 'same', text: 'a b' }])
  })
})

