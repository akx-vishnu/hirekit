import { ExtractError, extractFile } from './extract'
import { parseResume } from './parser/parse'
import { isResume } from './storage'
import type { Resume, TextLine } from './types'

/** Turn any supported upload (PDF/DOCX/TXT or a HireKit JSON export) into a Resume. */
export async function resumeFromFile(file: File): Promise<Resume> {
  if (file.name.toLowerCase().endsWith('.json') || file.type === 'application/json') {
    let data: unknown
    try {
      data = JSON.parse(await file.text())
    } catch {
      throw new ExtractError('That JSON file is not valid.')
    }
    if (!isResume(data)) throw new ExtractError("That JSON isn't a HireKit resume export.")
    return data
  }
  const lines = await extractFile(file)
  return parseResume(lines, file.name)
}

export async function sampleResume(): Promise<Resume> {
  const { default: lines } = await import('../data/sample-resume.json')
  return parseResume(lines as TextLine[], 'Akshaj_V_Nair_sample.pdf')
}

export function errorMessage(err: unknown): string {
  if (err instanceof ExtractError) return err.message
  return 'Something went wrong while reading that file. Try another format (PDF or DOCX).'
}
