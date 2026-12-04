import { describe, expect, it } from 'vitest'
import { countByStatus, csvCell, isOverdue, moveApplication, newApplication, toCsv, type Application } from '../tracker'

const NOW = '2026-12-04T09:00:00.000Z'

function app(overrides: Partial<Application> = {}): Application {
  return { ...newApplication({ company: 'Acme', role: 'Frontend Engineer' }, NOW), ...overrides }
}

describe('isOverdue', () => {
  it('flags a past follow-up on an open application', () => {
    expect(isOverdue(app({ followUpOn: '2026-12-01' }), '2026-12-04')).toBe(true)
  })

  it('ignores future, missing, and finished applications', () => {
    expect(isOverdue(app({ followUpOn: '2026-12-10' }), '2026-12-04')).toBe(false)
    expect(isOverdue(app({ followUpOn: null }), '2026-12-04')).toBe(false)
    expect(isOverdue(app({ followUpOn: '2026-12-01', status: 'offer' }), '2026-12-04')).toBe(false)
    expect(isOverdue(app({ followUpOn: '2026-12-01', status: 'rejected' }), '2026-12-04')).toBe(false)
  })
})

describe('moveApplication', () => {
  it('changes only the matching application and stamps updatedAt', () => {
    const a = app({ id: 'a1' })
    const b = app({ id: 'b2' })
    const later = '2026-12-05T10:00:00.000Z'
    const [moved, same] = moveApplication([a, b], 'a1', 'interview', later)
    expect(moved.status).toBe('interview')
    expect(moved.updatedAt).toBe(later)
    expect(same).toBe(b)
  })

  it('returns the same status untouched when nothing changes', () => {
    const a = app({ id: 'a1', status: 'applied', updatedAt: NOW })
    expect(moveApplication([a], 'a1', 'applied', '2026-12-05T10:00:00.000Z')[0]).toEqual(a)
  })
})

describe('countByStatus', () => {
  it('counts every status, including empty ones', () => {
    const counts = countByStatus([app({ status: 'applied' }), app({ status: 'applied' }), app({ status: 'offer' })])
    expect(counts).toEqual({ saved: 0, applied: 2, interview: 0, offer: 1, rejected: 0 })
  })
})

describe('csvCell', () => {
  it('quotes commas, quotes and newlines', () => {
    expect(csvCell('Acme, Inc.')).toBe('"Acme, Inc."')
    expect(csvCell('say "hi"')).toBe('"say ""hi"""')
    expect(csvCell('line\nbreak')).toBe('"line\nbreak"')
  })

  it('neutralises spreadsheet formulas', () => {
    expect(csvCell('=HYPERLINK("x")')).toBe(`"'=HYPERLINK(""x"")"`)
    expect(csvCell('+1 555')).toBe("'+1 555")
  })
})

describe('toCsv', () => {
  it('writes a header and one row per application with CRLF endings', () => {
    const csv = toCsv([app({ company: 'Acme', role: 'Dev', followUpOn: '2026-12-10', notes: 'ref, 42' })])
    const lines = csv.split('\r\n')
    expect(lines[0]).toBe('Company,Role,Status,Applied on,Follow up on,URL,Notes')
    expect(lines[1]).toBe('Acme,Dev,Saved,2026-12-04,2026-12-10,,"ref, 42"')
    expect(csv.endsWith('\r\n')).toBe(true)
  })
})
