import { describe, expect, it } from 'vitest'
import { itemsToLines, normalize, plainTextToLines } from '../extract/lines'

const item = (str: string, x: number, y: number, width = str.length * 4.5, height = 9) => ({ str, x, y, width, height })

describe('itemsToLines', () => {
  it('groups items by baseline and orders top to bottom, left to right', () => {
    const lines = itemsToLines([item('world', 35, 700), item('second', 10, 680), item('hello', 10, 700.5)], 1)
    expect(lines.map((l) => l.text)).toEqual(['hello world', 'second'])
  })

  it('uses a tab for a wide gap such as a right-aligned date', () => {
    const [line] = itemsToLines([item('Engineer', 25, 500), item('May 2026', 498, 500)], 1)
    expect(line.text).toBe('Engineer\tMay 2026')
  })

  it('keeps the largest font size of the row and drops empty items', () => {
    const lines = itemsToLines([item('NAME', 25, 800, 40, 20), item(' ', 70, 800)], 2)
    expect(lines).toEqual([{ text: 'NAME', size: 20, bold: false, page: 2 }])
  })
})

describe('normalize / plainTextToLines', () => {
  it('collapses whitespace but keeps column tabs', () => {
    expect(normalize('  a   b \t  c ')).toBe('a b\tc')
  })
  it('splits plain text into non-empty lines', () => {
    expect(plainTextToLines('A\r\n\r\nB  c\n').map((l) => l.text)).toEqual(['A', 'B c'])
  })
})
