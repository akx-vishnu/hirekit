import type { TextLine } from '../types'

const BULLET = /^\s*(?:[•●○◦▪▫■□‣⁃∙*–—-]|\d{1,2}[.)])\s+/

export const isBullet = (text: string) => BULLET.test(text)
export const stripBullet = (text: string) => text.replace(BULLET, '').trim()

/** A block of lines: a non-bullet header line(s) followed by bullets. */
export interface Block {
  head: string[]
  bullets: string[]
}

/**
 * Group section lines into entry blocks. A new block starts at a non-bullet line that
 * follows bullets, or that `isEntryStart` recognises (e.g. it carries a date).
 * Wrapped bullet lines are joined back onto their bullet.
 */
export function toBlocks(lines: TextLine[], isEntryStart: (text: string) => boolean): Block[] {
  const blocks: Block[] = []
  let current: Block | null = null
  let lastWasBullet = false

  for (const { text } of lines) {
    if (isBullet(text)) {
      const bullet = stripBullet(text)
      if (!bullet) continue
      if (!current) blocks.push((current = { head: [], bullets: [] }))
      current.bullets.push(bullet)
      lastWasBullet = true
      continue
    }
    if (lastWasBullet && current && isContinuation(current.bullets[current.bullets.length - 1], text)) {
      current.bullets[current.bullets.length - 1] += joiner(current.bullets[current.bullets.length - 1]) + text
      continue
    }
    if (!current || lastWasBullet || (isEntryStart(text) && current.head.length > 0)) {
      blocks.push((current = { head: [text], bullets: [] }))
    } else {
      current.head.push(text)
    }
    lastWasBullet = false
  }
  return blocks
}

/** A wrapped line continues the previous bullet when it doesn't look like a new heading. */
function isContinuation(prev: string, text: string): boolean {
  if (text.includes('\t')) return false
  if (/^[a-z(,;&]/.test(text)) return true
  return !/[.!?:]$/.test(prev) && !/[–—]/.test(text) && text.split(' ').length > 3
}

const joiner = (prev: string) => (prev.endsWith('-') && !prev.endsWith(' -') ? '' : ' ')
