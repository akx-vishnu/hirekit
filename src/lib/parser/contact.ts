import type { Contact, Link, TextLine } from '../types'
import { splitTop } from './split'

const EMAIL = /[\w.+-]+@[\w-]+(?:\.[\w-]+)+/
const PHONE = /(?:\+?\d{1,3}[\s.-]?)?(?:\(\d{2,4}\)[\s.-]?)?\d[\d\s.-]{7,}\d/
const URL_RE = /\b(?:https?:\/\/)?(?:www\.)?[a-z0-9-]+(?:\.[a-z0-9-]+)*\.(?:com|in|io|dev|app|me|org|net|co|ai|xyz|page|site|tech)(?:\/[\w\-./~%]*)?/gi
const SEPARATORS = '|•·◦▪\t'

/** Labels for common profile hosts. */
export function linkLabel(url: string): string {
  const u = url.toLowerCase()
  if (u.includes('linkedin.com')) return 'LinkedIn'
  if (u.includes('github.com')) return 'GitHub'
  if (u.includes('gitlab.com')) return 'GitLab'
  if (u.includes('behance.net') || u.includes('dribbble.com')) return 'Design'
  if (u.includes('leetcode.com')) return 'LeetCode'
  return 'Website'
}

export function parseContact(header: TextLine[]): { contact: Contact; leftover: string[] } {
  const contact: Contact = { name: '', headline: '', email: '', phone: '', location: '', links: [] }
  const leftover: string[] = []
  if (header.length === 0) return { contact, leftover }

  // The name is the largest text in the header (usually the first line).
  const nameLine = header.reduce((best, l) => (l.size > best.size ? l : best), header[0])
  contact.name = nameLine.text.replace(/\t.*/, '').trim()
  if (contact.name === contact.name.toUpperCase()) contact.name = titleCaseName(contact.name)

  for (const line of header) {
    if (line === nameLine) continue
    const parts = splitTop(line.text, SEPARATORS)
    const unused: string[] = []
    for (const part of parts) {
      if (!consume(part, contact)) unused.push(part)
    }
    if (unused.length === 0) continue
    const joined = unused.join(' | ')
    const isContactLine = parts.length > unused.length
    if (!contact.headline && !isContactLine && unused.length === parts.length) {
      contact.headline = line.text.replace(/\t/g, ' | ')
    } else if (!contact.location && isContactLine && looksLikeLocation(unused[0])) {
      contact.location = unused[0]
      if (unused.length > 1) leftover.push(unused.slice(1).join(' | '))
    } else {
      leftover.push(joined)
    }
  }
  return { contact, leftover }
}

function consume(part: string, c: Contact): boolean {
  const email = EMAIL.exec(part)
  if (email && email[0].length >= part.length - 8) {
    if (!c.email) c.email = email[0]
    return true
  }
  const phone = PHONE.exec(part)
  if (phone && phone[0].replace(/\D/g, '').length >= 8 && phone[0].length >= part.length - 8) {
    if (!c.phone) c.phone = phone[0].trim()
    return true
  }
  const urls = part.match(URL_RE)
  if (urls && urls[0].length >= part.length - 2) {
    addLink(c.links, urls[0])
    return true
  }
  return false
}

function addLink(links: Link[], raw: string) {
  const url = /^https?:\/\//i.test(raw) ? raw : `https://${raw}`
  if (links.some((l) => l.url.toLowerCase() === url.toLowerCase())) return
  links.push({ label: linkLabel(url), url })
}

function looksLikeLocation(s: string): boolean {
  return s.length <= 40 && /^[A-Za-z][A-Za-z .'-]*(,\s*[A-Za-z .'-]+)*$/.test(s) && !/\d/.test(s)
}

function titleCaseName(s: string): string {
  return s
    .toLowerCase()
    .split(/\s+/)
    .map((w) => (w.length <= 2 && !w.includes('.') ? w.toUpperCase() : w[0].toUpperCase() + w.slice(1)))
    .join(' ')
}
