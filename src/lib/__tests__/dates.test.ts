import { describe, expect, it } from 'vitest'
import { extractDates, formatRange, hasDate } from '../parser/dates'

describe('extractDates', () => {
  it.each([
    ['Engineer\tMay 2026 – Present', 'May 2026', 'Present', true, 'Engineer'],
    ['Intern | Jan. 2024 - Mar 2024', 'Jan 2024', 'Mar 2024', false, 'Intern'],
    ['B.Sc. CS 2023 — 2026', '2023', '2026', false, 'B.Sc. CS'],
    ['Dev (06/2021 to current)', '06/2021', 'Current', true, 'Dev'],
  ])('parses %s', (text, start, end, current, rest) => {
    const r = extractDates(text)
    expect(r.dates).toEqual({ start, end, current })
    expect(r.rest).toBe(rest)
  })

  it('parses a single year', () => {
    expect(extractDates('Class X – CBSE 89.2%\t2021').dates).toEqual({ start: '2021', end: '2021', current: false })
  })

  it('ignores numbers that are not dates', () => {
    expect(hasDate('Built for 50 users, 97/100 score')).toBe(false)
    expect(extractDates('No dates here').dates).toBeNull()
  })

  it('formats ranges', () => {
    expect(formatRange({ start: '2021', end: '2021', current: false })).toBe('2021')
    expect(formatRange({ start: 'May 2026', end: 'Present', current: true })).toBe('May 2026 – Present')
    expect(formatRange(null)).toBe('')
  })
})
