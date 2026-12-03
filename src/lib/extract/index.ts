import type { TextLine } from '../types'
import { plainTextToLines } from './lines'

export const MAX_FILE_BYTES = 5 * 1024 * 1024
export const ACCEPT = '.pdf,.docx,.txt,.md,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document,text/plain'

export class ExtractError extends Error {}

export type FileKind = 'pdf' | 'docx' | 'text'

export function detectKind(name: string, mime: string): FileKind | null {
  const lower = name.toLowerCase()
  if (lower.endsWith('.pdf') || mime === 'application/pdf') return 'pdf'
  if (lower.endsWith('.docx') || mime.includes('wordprocessingml')) return 'docx'
  if (/\.(txt|md)$/.test(lower) || mime.startsWith('text/')) return 'text'
  return null
}

/** Read a user file into text lines. Throws ExtractError with a user-facing message. */
export async function extractFile(file: File): Promise<TextLine[]> {
  const kind = detectKind(file.name, file.type)
  if (!kind) throw new ExtractError('Unsupported file. Upload a PDF, DOCX or TXT resume.')
  if (file.size > MAX_FILE_BYTES) throw new ExtractError('That file is over 5 MB. Resumes are usually much smaller.')
  if (file.size === 0) throw new ExtractError('That file is empty.')

  let lines: TextLine[]
  try {
    const data = await file.arrayBuffer()
    if (kind === 'pdf') lines = await (await import('./pdf')).extractPdf(data)
    else if (kind === 'docx') lines = await (await import('./docx')).extractDocx(data)
    else lines = plainTextToLines(new TextDecoder().decode(data))
  } catch (err) {
    const reason = err instanceof Error && /password/i.test(err.message) ? ' It looks password-protected.' : ''
    throw new ExtractError(`Couldn't read that file.${reason}`, { cause: err })
  }

  if (lines.map((l) => l.text).join('').length < 40)
    throw new ExtractError('No selectable text found. Scanned/image PDFs are not supported yet; export your resume as a text PDF.')
  return lines
}
