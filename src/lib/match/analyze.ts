import type { Resume } from '../types'
import { extractSkills } from './skills'

export interface MatchResult {
  /** 0–100, share of the job's skills the resume covers. Null when the job lists no known skills. */
  score: number | null
  /** Job skills the resume covers, in dictionary order. */
  matched: string[]
  /** Job skills the resume does not show yet. */
  missing: string[]
  /** Skills on the resume that the job does not ask for. */
  extra: string[]
  /** Job skills that appear only in free text (bullets, summary), not in the skills section. */
  inBulletsOnly: string[]
}

/** Every text field on the resume that can evidence a skill. */
export function resumeText(r: Resume): string {
  return [
    r.summary,
    ...r.skills.flatMap((g) => g.skills),
    ...r.experience.flatMap((e) => [e.title, ...e.bullets]),
    ...r.projects.flatMap((p) => [p.name, p.description, ...p.tech, ...p.bullets]),
  ].join('\n')
}

/** Compare a resume with a job description using the skill dictionary. */
export function analyzeMatch(resume: Resume, jobText: string): MatchResult {
  const jobSkills = extractSkills(jobText)
  const listed = new Set(extractSkills(resume.skills.flatMap((g) => g.skills).join('\n')))
  const resumeSkills = extractSkills(resumeText(resume))
  const resumeSet = new Set(resumeSkills)

  const matched = jobSkills.filter((s) => resumeSet.has(s))
  const missing = jobSkills.filter((s) => !resumeSet.has(s))
  const extra = resumeSkills.filter((s) => !jobSkills.includes(s))
  const inBulletsOnly = matched.filter((s) => !listed.has(s))

  return {
    score: jobSkills.length === 0 ? null : Math.round((matched.length / jobSkills.length) * 100),
    matched,
    missing,
    extra,
    inBulletsOnly,
  }
}

