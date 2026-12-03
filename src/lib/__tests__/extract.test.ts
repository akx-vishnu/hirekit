import { describe, expect, it } from 'vitest'
import { detectKind, extractFile, ExtractError } from '../extract'
import { htmlToLines } from '../extract/docx'

describe('detectKind', () => {
  it.each([
    ['cv.PDF', '', 'pdf'],
    ['cv.docx', '', 'docx'],
    ['cv.txt', 'text/plain', 'text'],
    ['cv.png', 'image/png', null],
  ])('%s → %s', (name, mime, kind) => expect(detectKind(name, mime)).toBe(kind))
})

describe('extractFile', () => {
  it('rejects unsupported and empty files with friendly errors', async () => {
    await expect(extractFile(new File(['x'], 'a.png', { type: 'image/png' }))).rejects.toThrow(ExtractError)
    await expect(extractFile(new File([], 'a.txt', { type: 'text/plain' }))).rejects.toThrow('empty')
    await expect(extractFile(new File(['tiny'], 'a.txt', { type: 'text/plain' }))).rejects.toThrow('No selectable text')
  })

  it('reads plain text resumes', async () => {
    const text = 'Jane Doe\njane@x.com\nSKILLS\nReact, TypeScript, Node.js, PostgreSQL\n'
    const lines = await extractFile(new File([text], 'cv.txt', { type: 'text/plain' }))
    expect(lines.map((l) => l.text)).toEqual(['Jane Doe', 'jane@x.com', 'SKILLS', 'React, TypeScript, Node.js, PostgreSQL'])
  })
})

describe('htmlToLines (DOCX)', () => {
  it('maps headings, bold paragraphs and list items', () => {
    const lines = htmlToLines('<h1>Jane</h1><p><strong>EXPERIENCE</strong></p><ul><li><p>Built it</p></li></ul><p>Plain</p>')
    expect(lines).toEqual([
      { text: 'Jane', size: 20, bold: false, page: 1 },
      { text: 'EXPERIENCE', size: 10, bold: true, page: 1 },
      { text: '• Built it', size: 10, bold: false, page: 1 },
      { text: 'Plain', size: 10, bold: false, page: 1 },
    ])
  })
})
