import type { TextLine } from '../types'
import { normalize } from './lines'

const HEADING_SIZE: Record<string, number> = { H1: 20, H2: 14, H3: 12, H4: 11 }
const BODY_SIZE = 10

/** Convert DOCX HTML (from mammoth) to lines, keeping heading and bold hints. */
export function htmlToLines(html: string): TextLine[] {
  const doc = new DOMParser().parseFromString(`<body>${html}</body>`, 'text/html')
  const lines: TextLine[] = []
  for (const el of Array.from(doc.body.querySelectorAll('h1,h2,h3,h4,p,li'))) {
    if (el.tagName === 'P' && el.closest('li')) continue
    const text = normalize(el.textContent ?? '')
    if (!text) continue
    const strong = Array.from(el.querySelectorAll('strong,b'))
      .map((s) => s.textContent ?? '')
      .join('')
      .trim()
    const bold = strong.length > 0 && strong.length >= text.replace(/\s/g, '').length * 0.9
    lines.push({
      text: el.tagName === 'LI' ? `• ${text}` : text,
      size: HEADING_SIZE[el.tagName] ?? BODY_SIZE,
      bold,
      page: 1,
    })
  }
  return lines
}

export async function extractDocx(data: ArrayBuffer): Promise<TextLine[]> {
  const mammoth = await import('mammoth')
  const { value } = await mammoth.convertToHtml({ arrayBuffer: data })
  return htmlToLines(value)
}
