import { describe, expect, it } from 'vitest'
import { headingKind, splitSections, toTitle } from '../parser/sections'
import { splitTop } from '../parser/split'

const l = (text: string, size = 10, bold = false) => ({ text, size, bold, page: 1 })

describe('headingKind', () => {
  it.each([
    ['WORK EXPERIENCE', 'experience'],
    ['Professional Summary', 'summary'],
    ['Technical Skills:', 'skills'],
    ['Projects', 'projects'],
    ['EDUCATION', 'education'],
    ['CERTIFICATIONS', 'extra'],
  ])('%s → %s', (text, kind) => {
    expect(headingKind(l(text, 12), 10)).toBe(kind)
  })

  it('needs heading styling for optional sections', () => {
    expect(headingKind(l('Languages'), 10)).toBeNull()
    expect(headingKind(l('Languages', 10, true), 10)).toBe('extra')
  })

  it('rejects long lines', () => {
    expect(headingKind(l('Experience building scalable APIs for many teams'), 10)).toBeNull()
  })
})

describe('splitSections', () => {
  it('puts lines before the first heading into the header', () => {
    const s = splitSections([l('Jane Doe', 20), l('jane@x.com'), l('SKILLS', 12), l('React, Go'), l('React, Go')])
    expect(s.map((x) => [x.kind, x.lines.length])).toEqual([
      ['header', 2],
      ['skills', 2],
    ])
    expect(s[1].title).toBe('Skills')
  })
})

describe('helpers', () => {
  it('title-cases upper-case headings', () => {
    expect(toTitle('RESEARCH & PUBLICATIONS')).toBe('Research & Publications')
    expect(toTitle('Mixed Case')).toBe('Mixed Case')
  })
  it('splits outside brackets only', () => {
    expect(splitTop('a, b (c, d), e', ',')).toEqual(['a', 'b (c, d)', 'e'])
  })
})
