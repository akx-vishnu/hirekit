import { describe, expect, it } from 'vitest'
import { toBlocks } from '../parser/bullets'
import { parseContact } from '../parser/contact'
import { hasDate } from '../parser/dates'
import { parseEducation, parseExperience, parseProjects, splitHead } from '../parser/entries'
import { sequentialIds } from '../parser/parse'
import { mergeWrapped, parseSkills } from '../parser/skills'

const lines = (...texts: string[]) => texts.map((text) => ({ text, size: 10, page: 1 }))

describe('parseContact', () => {
  it('finds name, headline, email, phone, location and links', () => {
    const { contact } = parseContact([
      { text: 'JANE DOE', size: 22, page: 1 },
      ...lines('Senior Frontend Engineer', 'Pune, India | +91 98765 43210 | jane.doe@mail.com | github.com/janedoe', 'https://jane.dev'),
    ])
    expect(contact).toEqual({
      name: 'Jane Doe',
      headline: 'Senior Frontend Engineer',
      email: 'jane.doe@mail.com',
      phone: '+91 98765 43210',
      location: 'Pune, India',
      links: [
        { label: 'GitHub', url: 'https://github.com/janedoe' },
        { label: 'Website', url: 'https://jane.dev' },
      ],
    })
  })
  it('handles an empty header', () => {
    expect(parseContact([]).contact.name).toBe('')
  })
})

describe('toBlocks', () => {
  it('joins wrapped bullets and starts a block after bullets', () => {
    const blocks = toBlocks(
      lines('Dev\t2024', '• Built a thing that served', 'many users at scale.', '• Shipped', 'Next role\t2023', '- Did work'),
      hasDate,
    )
    expect(blocks).toEqual([
      { head: ['Dev\t2024'], bullets: ['Built a thing that served many users at scale.', 'Shipped'] },
      { head: ['Next role\t2023'], bullets: ['Did work'] },
    ])
  })
})

describe('entries', () => {
  const ids = () => sequentialIds('t')

  it('splits heads', () => {
    expect(splitHead('Engineer at Acme')).toEqual(['Engineer', 'Acme'])
    expect(splitHead('Engineer – Acme, placed at Beta')).toEqual(['Engineer', 'Acme, placed at Beta'])
  })

  it('parses experience with company on the second line', () => {
    const [e] = parseExperience(lines('Cybersecurity Intern\tSep 2024 – Oct 2024', 'Corizo', '• Learned things.'), ids())
    expect(e).toMatchObject({
      title: 'Cybersecurity Intern',
      company: 'Corizo',
      dates: { start: 'Sep 2024', end: 'Oct 2024', current: false },
      bullets: ['Learned things.'],
    })
  })

  it('parses projects with a tech column and a Tech: line', () => {
    const [a, b] = parseProjects(
      lines('EcoScan AI – Food label analyzer\tReact · Flask', '• Built OCR.', 'HireKit', '• Tech: React, Vite', '• Parses resumes.'),
      ids(),
    )
    expect(a).toMatchObject({ name: 'EcoScan AI', description: 'Food label analyzer', tech: ['React', 'Flask'], bullets: ['Built OCR.'] })
    expect(b).toMatchObject({ name: 'HireKit', tech: ['React', 'Vite'], bullets: ['Parses resumes.'] })
  })

  it('parses education rows', () => {
    const ed = parseEducation(lines('B.Sc. Computer Science\t2023 – 2026', 'Some College', 'Class XII – CBSE 86%\t2023', 'Some School'), ids())
    expect(ed.map((e) => [e.degree, e.school, e.details, e.dates?.end])).toEqual([
      ['B.Sc. Computer Science', 'Some College', '', '2026'],
      ['Class XII', 'Some School', 'CBSE 86%', '2023'],
    ])
  })
})

describe('skills', () => {
  it('groups labelled lines and merges wrapped lists', () => {
    const groups = parseSkills(
      lines('Languages: Python, TypeScript', 'Soft Skills: Teamwork · Problem-Solving ·', 'Leadership', 'Docker, Git'),
      sequentialIds(),
    )
    expect(groups.map((g) => [g.category, g.skills])).toEqual([
      ['Languages', ['Python', 'TypeScript']],
      ['Soft Skills', ['Teamwork', 'Problem-Solving', 'Leadership']],
      ['Skills', ['Docker', 'Git']],
    ])
  })
  it('merges lines that end on a dangling word', () => {
    expect(mergeWrapped(['IBM: Intro to', 'Software Engineering'])).toEqual(['IBM: Intro to Software Engineering'])
  })
})
