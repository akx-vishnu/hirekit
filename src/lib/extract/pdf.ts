import type { TextLine } from '../types'
import { itemsToLines, type PositionedItem } from './lines'

/** Extract reading-order lines from a PDF. pdf.js is loaded lazily and parses in its own worker. */
export async function extractPdf(data: ArrayBuffer): Promise<TextLine[]> {
  const [pdfjs, workerUrl] = await Promise.all([
    import('pdfjs-dist'),
    import('pdfjs-dist/build/pdf.worker.min.mjs?url').then((m) => m.default),
  ])
  pdfjs.GlobalWorkerOptions.workerSrc = workerUrl

  const task = pdfjs.getDocument({ data: new Uint8Array(data) })
  const doc = await task.promise
  try {
    const lines: TextLine[] = []
    for (let p = 1; p <= doc.numPages; p++) {
      const page = await doc.getPage(p)
      const content = await page.getTextContent()
      const items: PositionedItem[] = []
      for (const raw of content.items) {
        if (!('str' in raw)) continue
        const [, , , d, e, f] = raw.transform as number[]
        items.push({ str: raw.str, x: e, y: f, width: raw.width, height: raw.height || Math.abs(d) })
      }
      lines.push(...itemsToLines(items, p))
    }
    return lines
  } finally {
    void task.destroy()
  }
}
