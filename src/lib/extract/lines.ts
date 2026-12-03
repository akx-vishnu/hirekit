import type { TextLine } from '../types'

/** A positioned text run as reported by a PDF text layer. */
export interface PositionedItem {
  str: string
  x: number
  /** Baseline y (PDF space: grows upwards). */
  y: number
  width: number
  height: number
  bold?: boolean
}

/** Separator used for a wide horizontal gap (e.g. a right-aligned date column). */
export const COLUMN_GAP = '\t'

/**
 * Rebuild reading-order lines from positioned PDF text items.
 * Items are grouped by baseline (within a tolerance), sorted left to right,
 * and joined with a space, or with a tab when the gap looks like a column break.
 */
export function itemsToLines(items: PositionedItem[], page: number): TextLine[] {
  const usable = items.filter((i) => i.str.trim().length > 0)
  const rows: PositionedItem[][] = []
  const sorted = [...usable].sort((a, b) => b.y - a.y || a.x - b.x)

  for (const item of sorted) {
    const tolerance = Math.max(2, item.height * 0.4)
    const row = rows.find((r) => Math.abs(r[0].y - item.y) <= tolerance)
    if (row) row.push(item)
    else rows.push([item])
  }

  return rows
    .sort((a, b) => b[0].y - a[0].y)
    .map((row) => {
      row.sort((a, b) => a.x - b.x)
      let text = ''
      let prevEnd = -Infinity
      for (const item of row) {
        if (text) {
          const gap = item.x - prevEnd
          const charWidth = item.height * 0.5
          if (gap > charWidth * 6) text += COLUMN_GAP
          else if (gap > charWidth * 0.15 && !text.endsWith(' ') && !item.str.startsWith(' ')) text += ' '
        }
        text += item.str
        prevEnd = item.x + item.width
      }
      const size = Math.max(...row.map((i) => i.height))
      const bold = row.every((i) => i.bold)
      return { text: normalize(text), size: Math.round(size * 10) / 10, bold, page }
    })
    .filter((l) => l.text.length > 0)
}

/** Collapse runs of spaces, keep column tabs, trim. */
export function normalize(text: string): string {
  return text
    .replace(/ /g, ' ')
    .split(COLUMN_GAP)
    .map((part) => part.replace(/\s+/g, ' ').trim())
    .filter(Boolean)
    .join(COLUMN_GAP)
}

/** Split plain text (TXT, DOCX raw text) into lines with a uniform size. */
export function plainTextToLines(text: string, size = 10): TextLine[] {
  return text
    .split(/\r?\n/)
    .map((t) => normalize(t))
    .filter(Boolean)
    .map((t) => ({ text: t, size, page: 1 }))
}
