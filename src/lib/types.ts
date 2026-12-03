/** A line of text reconstructed from a document, with layout hints used by the parser. */
export interface TextLine {
  text: string
  /** Font size in points (PDF) or a heading-derived estimate (DOCX/TXT). */
  size: number
  bold?: boolean
  page: number
}

export interface DateRange {
  start: string
  end: string
  current: boolean
}

export interface Link {
  label: string
  url: string
}

export interface Contact {
  name: string
  headline: string
  email: string
  phone: string
  location: string
  links: Link[]
}

export interface SkillGroup {
  id: string
  category: string
  skills: string[]
}

export interface Experience {
  id: string
  title: string
  company: string
  location: string
  dates: DateRange | null
  bullets: string[]
}

export interface Project {
  id: string
  name: string
  description: string
  tech: string[]
  bullets: string[]
}

export interface Education {
  id: string
  degree: string
  school: string
  details: string
  dates: DateRange | null
}

export interface ExtraSection {
  id: string
  title: string
  items: string[]
}

export interface Resume {
  contact: Contact
  summary: string
  skills: SkillGroup[]
  experience: Experience[]
  projects: Project[]
  education: Education[]
  extras: ExtraSection[]
  meta: {
    fileName: string
    parsedAt: string
    rawText: string
  }
}

export type SectionKind =
  | 'summary'
  | 'skills'
  | 'experience'
  | 'projects'
  | 'education'
  | 'extra'
