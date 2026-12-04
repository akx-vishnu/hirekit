import { describe, expect, it } from 'vitest'
import { analyzeMatch } from '../match/analyze'
import { extractSkills } from '../match/skills'
import type { Resume } from '../types'

function resume(overrides: Partial<Resume> = {}): Resume {
  return {
    contact: { name: 'Test Person', headline: '', email: 'a@b.co', phone: '', location: '', links: [] },
    summary: '',
    skills: [],
    experience: [],
    projects: [],
    education: [],
    extras: [],
    meta: { fileName: 'x.pdf', parsedAt: '2026-01-01T00:00:00.000Z', rawText: '' },
    ...overrides,
  }
}

describe('extractSkills', () => {
  it('finds canonical names from aliases', () => {
    expect(extractSkills('Built APIs in Node.js with Postgres and React.js')).toEqual(['React', 'Node.js', 'PostgreSQL'])
  })

  it('respects word boundaries', () => {
    // "git" must not match inside "github"; "java" must not match "javascript".
    expect(extractSkills('GitHub Actions')).toEqual(['CI/CD', 'Git'])
    expect(extractSkills('javascript only')).toEqual(['JavaScript'])
    expect(extractSkills('Built with Next.js')).toEqual(['Next.js'])
  })

  it('handles symbols in names and returns dictionary order', () => {
    expect(extractSkills('Docker, TypeScript, and CI/CD pipelines')).toEqual(['TypeScript', 'Docker', 'CI/CD'])
  })

  it('returns nothing for unrelated text', () => {
    expect(extractSkills('We value curiosity and teamwork.')).toEqual([])
  })
})

describe('analyzeMatch', () => {
  it('scores coverage of the job skills', () => {
    const r = resume({
      skills: [{ id: 's', category: 'Languages', skills: ['TypeScript', 'React', 'Python'] }],
    })
    const job = 'We need TypeScript, React, Docker and PostgreSQL experience.'
    const result = analyzeMatch(r, job)
    expect(result.matched).toEqual(['TypeScript', 'React'])
    expect(result.missing).toEqual(['PostgreSQL', 'Docker'])
    expect(result.score).toBe(50)
    expect(result.extra).toEqual(['Python'])
  })

  it('counts skills evidenced only in bullets separately', () => {
    const r = resume({
      skills: [{ id: 's', category: 'Languages', skills: ['React'] }],
      experience: [
        {
          id: 'e',
          title: 'Engineer',
          company: 'Co',
          location: '',
          dates: null,
          bullets: ['Shipped a Docker based pipeline'],
        },
      ],
    })
    const result = analyzeMatch(r, 'Docker and React')
    expect(result.matched).toEqual(['React', 'Docker'])
    expect(result.inBulletsOnly).toEqual(['Docker'])
    expect(result.score).toBe(100)
  })

  it('returns a null score when the job lists no known skills', () => {
    const result = analyzeMatch(resume(), 'We are a friendly team that likes lunch.')
    expect(result.score).toBeNull()
    expect(result.matched).toEqual([])
  })
})

