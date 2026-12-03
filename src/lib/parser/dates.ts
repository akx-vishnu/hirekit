import type { DateRange } from '../types'

const MONTH = '(?:jan(?:uary)?|feb(?:ruary)?|mar(?:ch)?|apr(?:il)?|may|jun(?:e)?|jul(?:y)?|aug(?:ust)?|sep(?:t(?:ember)?)?|oct(?:ober)?|nov(?:ember)?|dec(?:ember)?)\\.?'
const POINT = `(?:${MONTH}\\s+\\d{4}|\\d{1,2}[/.-]\\d{4}|\\d{4})`
const END = `(?:${POINT}|present|current|now|ongoing|till date|to date)`
const RANGE = new RegExp(`(${POINT})\\s*(?:[-–—]+|to|until)\\s*(${END})`, 'i')
const SINGLE = new RegExp(`(?:^|[\\s(|])(${MONTH}\\s+\\d{4}|(?:19|20)\\d{2})(?=$|[\\s)|,])`, 'i')
const CURRENT = /^(present|current|now|ongoing|till date|to date)$/i

const titleCase = (s: string) =>
  s.replace(/([a-z])\./gi, '$1').replace(/\s+/g, ' ').trim().replace(/^([a-z])/i, (c) => c.toUpperCase())

/** Find a date range (or single date) in text. Returns the range and the text with the date removed. */
export function extractDates(text: string): { dates: DateRange | null; rest: string } {
  const range = RANGE.exec(text)
  if (range) {
    const end = titleCase(range[2])
    return {
      dates: { start: titleCase(range[1]), end, current: CURRENT.test(end) },
      rest: cleanup(text.replace(range[0], ' ')),
    }
  }
  const single = SINGLE.exec(text)
  if (single) {
    const value = titleCase(single[1])
    return { dates: { start: value, end: value, current: false }, rest: cleanup(text.replace(single[1], ' ')) }
  }
  return { dates: null, rest: text }
}

export function hasDate(text: string): boolean {
  return RANGE.test(text) || SINGLE.test(text)
}

export function formatRange(d: DateRange | null): string {
  if (!d) return ''
  return d.start === d.end ? d.start : `${d.start} – ${d.end}`
}

function cleanup(text: string): string {
  return text
    .split('\t')
    .map((p) => p.replace(/\s+/g, ' ').replace(/[\s|,–—-]+$/, '').replace(/^[\s|,–—-]+/, '').replace(/\(\s*\)/g, '').trim())
    .filter(Boolean)
    .join('\t')
}
