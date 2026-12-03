import type { Resume } from './types'

export interface Check {
  id: string
  label: string
  ok: boolean
  weight: number
  tip: string
}

const words = (s: string) => s.split(/\s+/).filter(Boolean).length
const METRIC = /\d+%|\d+\+|\d{2,}|\b\d+x\b|\$\d|₹\d|\b(one|two|three|four|five|ten|hundred)\b/i
const WEAK_START = /^(responsible for|worked on|helped|assisted|involved in|participated in)\b/i

export function allBullets(r: Resume): string[] {
  return [...r.experience.flatMap((e) => e.bullets), ...r.projects.flatMap((p) => p.bullets)]
}

/** Resume health checks used for the parse report and, later, the ATS export. */
export function checkResume(r: Resume): Check[] {
  const bullets = allBullets(r)
  const withMetric = bullets.filter((b) => METRIC.test(b)).length
  const weak = bullets.filter((b) => WEAK_START.test(b)).length
  const long = bullets.filter((b) => words(b) > 45).length
  const skillCount = r.skills.reduce((n, g) => n + g.skills.length, 0)

  return [
    { id: 'name', label: 'Name', ok: r.contact.name.length > 1, weight: 1, tip: 'Add your full name at the top.' },
    { id: 'email', label: 'Email', ok: /@/.test(r.contact.email), weight: 1, tip: 'Recruiters need an email to reach you.' },
    { id: 'phone', label: 'Phone', ok: r.contact.phone.replace(/\D/g, '').length >= 8, weight: 0.5, tip: 'Add a phone number.' },
    { id: 'links', label: 'Profile links', ok: r.contact.links.length > 0, weight: 0.5, tip: 'Link your LinkedIn or GitHub.' },
    {
      id: 'summary',
      label: 'Summary (20–80 words)',
      ok: words(r.summary) >= 20 && words(r.summary) <= 80,
      weight: 1,
      tip: r.summary ? `Your summary is ${words(r.summary)} words; aim for 20–80.` : 'Add a 2–3 line summary.',
    },
    { id: 'skills', label: 'Skills (8+)', ok: skillCount >= 8, weight: 1, tip: 'List at least 8 concrete skills.' },
    {
      id: 'experience',
      label: 'Experience or projects',
      ok: r.experience.length + r.projects.length > 0,
      weight: 2,
      tip: 'Add at least one role or project.',
    },
    {
      id: 'dates',
      label: 'Dates on every role',
      ok: r.experience.every((e) => e.dates !== null),
      weight: 0.5,
      tip: 'ATS filters often rely on dates; add them to each role.',
    },
    { id: 'education', label: 'Education', ok: r.education.length > 0, weight: 1, tip: 'Add your degree.' },
    {
      id: 'metrics',
      label: 'Quantified bullets (30%+)',
      ok: bullets.length > 0 && withMetric / bullets.length >= 0.3,
      weight: 1.5,
      tip: `${withMetric} of ${bullets.length} bullets have a number. Add scale, %, time saved or users.`,
    },
    {
      id: 'verbs',
      label: 'Strong action verbs',
      ok: weak === 0,
      weight: 1,
      tip: `${weak} bullet(s) start with "responsible for", "worked on" or similar.`,
    },
    {
      id: 'length',
      label: 'Concise bullets (≤45 words)',
      ok: long === 0,
      weight: 0.5,
      tip: `${long} bullet(s) are over 45 words; split or trim them.`,
    },
  ]
}

/** Weighted 0–100 score. */
export function score(checks: Check[]): number {
  const total = checks.reduce((n, c) => n + c.weight, 0)
  const got = checks.reduce((n, c) => n + (c.ok ? c.weight : 0), 0)
  return total === 0 ? 0 : Math.round((got / total) * 100)
}
