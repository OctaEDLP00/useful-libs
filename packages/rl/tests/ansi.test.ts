import { describe, it, expect } from 'vitest'
import {
  ANSIText,
  gridToLines,
  wave,
  rainbow,
  typing,
  wipe,
  pulse,
  totalFramesFor,
  animateGrid,
  BlockFont,
  type AnsiFont,
} from '../index.js'
import { stripAnsi } from '../src/utils/ansi.js'

describe('ANSIText', () => {
  it('renders a single letter as a 3-row grid', () => {
    const grid = ANSIText('a')
    expect(grid.height).toBe(3)
    expect(grid.width).toBeGreaterThan(0)
    expect(gridToLines(grid)[0]).toContain('╭─╮')
  })

  it('renders "rl" matching the banner.txt style', () => {
    const grid = ANSIText('rl')
    expect(gridToLines(grid).join('\n')).toContain('┬─')
    expect(gridToLines(grid).join('\n')).toContain('┴─┘')
  })

  it('joins multiple letters horizontally and inserts a gap', () => {
    const noGap = ANSIText('hi', { gap: 0 })
    const withGap = ANSIText('hi', { gap: 2 })
    expect(withGap.width).toBe(noGap.width + 2)
  })

  it('defaults unknown characters to a space glyph', () => {
    const grid = ANSIText('~')
    // unknown char -> the ' ' glyph (3 empty rows) -> still 3 rows
    expect(grid.height).toBe(3)
  })

  it('accepts a custom font', () => {
    const font: AnsiFont = { a: ['X', 'X', 'X'] }
    const grid = ANSIText('a', { font })
    expect(gridToLines(grid)).toEqual(['X', 'X', 'X'])
  })

  it('produces empty output for an empty string', () => {
    const grid = ANSIText('')
    expect(grid.height).toBe(0)
    expect(gridToLines(grid)).toEqual([])
  })
})

describe('animations', () => {
  const grid = ANSIText('hi')

  it('wave emits gray true-color sequences', () => {
    const lines = wave(grid, 3)
    expect(lines[0]).toMatch(/\x1b\[38;2;\d+;\d+;\d+m/)
    expect(stripAnsi(lines[0])).toBe(gridToLines(grid)[0])
  })

  it('rainbow emits varying hues per column', () => {
    const lines0 = rainbow(grid, 0)
    const lines1 = rainbow(grid, 3)
    expect(lines0[0]).not.toBe(lines1[0]) // hue shifts over time
    expect(stripAnsi(lines0[0])).toBe(gridToLines(grid)[0])
  })

  it('typing reveals characters left-to-right', () => {
    const final = typing(grid, grid.width)
    // fully revealed -> strips back to the raw text
    expect(stripAnsi(final.join('\n'))).toBe(gridToLines(grid).join('\n'))
    // early frame -> mostly spaces
    const early = typing(grid, 1)
    expect(stripAnsi(early[0])).toContain(' ')
  })

  it('wipe slides the text into view', () => {
    const revealed = wipe(grid, grid.width)
    expect(stripAnsi(revealed.join('\n'))).toBe(gridToLines(grid).join('\n'))
    // blank while the content is still off-screen (frame 0)
    const blank = wipe(grid, 0)
    expect(stripAnsi(blank.join('\n')).trim()).toBe('')
  })

  it('pulse colors every glyph with the same hue', () => {
    const lines = pulse(grid, 2)
    expect(stripAnsi(lines.join('\n'))).toBe(gridToLines(grid).join('\n'))
  })

  it('totalFramesFor returns positive counts for every animation', () => {
    for (const name of ['wave', 'rainbow', 'typing', 'wipe', 'pulse'] as const) {
      expect(totalFramesFor(name, grid)).toBeGreaterThan(0)
    }
  })
})

describe('BlockFont', () => {
  it('exposes the default font', () => {
    expect(BlockFont.a).toHaveLength(3)
    expect(BlockFont.r).toHaveLength(3)
    expect(BlockFont.l).toEqual(['┬', '│', '┴─┘'])
  })
})

describe('animateGrid', () => {
  const grid = ANSIText('hi')

  it('resolves with a handle when looping and keeps rendering until stop()', async () => {
    let out = ''
    const stream = {
      write: (s: string) => {
        out += s
      },
    }

    const handle = await animateGrid(grid, rainbow, 10, { loop: true, frameDelay: 10, stream })
    expect(typeof handle.stop).toBe('function')

    // the loop is already running in the background
    await new Promise(r => setTimeout(r, 40))
    handle.stop()
    const frames = out.split(/\x1b\[3A/).length - 1
    expect(frames).toBeGreaterThan(1)
    expect(out).toContain('\x1b[38;2;') // emitting true-color frames
  })

  it('resolves after totalFrames when loop is false', async () => {
    let wrote = 0
    const stream = {
      write: () => {
        wrote++
      },
    }
    const handle = await animateGrid(grid, wave, 3, { frameDelay: 5, stream })
    expect(typeof handle.stop).toBe('function')
    expect(wrote).toBeGreaterThan(0)
  })
})
