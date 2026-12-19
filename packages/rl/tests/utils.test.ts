import { describe, it, expect } from 'vitest'
import {
  HIDE_CURSOR,
  SHOW_CURSOR,
  stripAnsi,
  visiblePad,
  truncateVisible,
  wrapText,
  formatTime,
  summarizeError,
  extractErrorLines,
  table,
  columnsList,
  printBanner,
  padStart,
  padEnd,
} from '../index.js'

describe('ansi utils', () => {
  it('exports cursor escape codes', () => {
    expect(HIDE_CURSOR).toBe('\x1b[?25l')
    expect(SHOW_CURSOR).toBe('\x1b[?25h')
  })

  it('stripAnsi removes color sequences', () => {
    expect(stripAnsi('\x1b[36mHello\x1b[39m')).toBe('Hello')
    expect(stripAnsi('\x1b[1;32mok\x1b[0m plain')).toBe('ok plain')
    expect(stripAnsi('plain')).toBe('plain')
  })

  it('visiblePad pads based on visible width', () => {
    expect(visiblePad('hi', 5)).toBe('hi   ')
    expect(visiblePad('\x1b[36mhi\x1b[39m', 4)).toBe('\x1b[36mhi\x1b[39m  ')
    expect(visiblePad('toolong', 3)).toBe('toolong')
  })

  it('truncateVisible truncates on visible width and adds ellipsis', () => {
    expect(truncateVisible('hello world', 8)).toBe('hello w…')
    expect(truncateVisible('short', 10)).toBe('short')
    expect(truncateVisible('\x1b[31mhello world\x1b[39m', 6)).toBe('hello…')
    expect(truncateVisible('abc', 1)).toBe('…')
  })

  it('wrapText word-wraps at the given width', () => {
    expect(wrapText('the quick brown fox', 9)).toEqual(['the quick', 'brown fox'])
    expect(wrapText('one two', 20)).toEqual(['one two'])
    expect(wrapText('', 10)).toEqual([''])
  })

  it('wrapText hard-splits words longer than the width', () => {
    expect(wrapText('abcdefghij', 4)).toEqual(['abcd', 'efgh', 'ij'])
  })
})

describe('formatTime', () => {
  it('formats milliseconds under a second', () => {
    expect(formatTime(832)).toBe('832ms')
    expect(formatTime(0)).toBe('0ms')
  })

  it('formats seconds with one decimal', () => {
    expect(formatTime(3200)).toBe('3.2s')
    expect(formatTime(59500)).toBe('59.5s')
  })

  it('formats minutes and seconds', () => {
    expect(formatTime(125000)).toBe('2m 5s')
    expect(formatTime(60000)).toBe('1m 0s')
  })
})

describe('summarizeError', () => {
  it('filters npm noise and returns the first useful line', () => {
    const stderr = [
      'npm WARN deprecated request@2.88.2',
      'npm notice integrity: sha512-...',
      '',
      '> some-pkg@1.0.0 build',
      'added 142 packages in 12s',
      'ENOENT: no such file or directory',
    ].join('\n')

    expect(summarizeError(stderr)).toBe('ENOENT: no such file or directory')
  })

  it('falls back to stdout when stderr is empty', () => {
    expect(summarizeError('', 'up to date\nError: boom')).toBe('Error: boom')
  })

  it('truncates long reasons with an ellipsis', () => {
    const reason = summarizeError('x'.repeat(200), '', 80)
    expect(reason.length).toBe(80)
    expect(reason.endsWith('…')).toBe(true)
  })

  it('returns Unknown error when nothing useful remains', () => {
    expect(summarizeError('npm warn cleanup\n\nadded 3 packages')).toBe('Unknown error')
  })

  it('extractErrorLines returns all filtered lines', () => {
    const lines = extractErrorLines('npm http fetch\nline one\nline two')
    expect(lines).toEqual(['line one', 'line two'])
  })
})

describe('table', () => {
  it('aligns cells to the widest column', () => {
    const out = table({
      headers: ['Skill', 'Status'],
      rows: [
        ['react-best-practices', 'ok'],
        ['vue', 'installed'],
      ],
      width: 60,
    })
    const plain = stripAnsi(out)

    expect(plain).toContain('| Skill                | Status    |')
    expect(plain).toContain('| react-best-practices | ok        |')
    expect(plain).toContain('| vue                  | installed |')
  })

  it('wraps long cell content onto continuation rows', () => {
    const out = table({
      headers: ['Name', 'Description'],
      rows: [['demo', 'a very long description that must wrap here']],
      width: 40,
    })
    const lines = stripAnsi(out).split('\n')

    expect(lines.length).toBeGreaterThan(3)
    expect(lines[lines.length - 1]).toContain('here')
  })
})

describe('columnsList', () => {
  it('lays items out in a grid of the requested columns', () => {
    const out = columnsList(['React', 'Vue', 'Svelte', 'Astro', 'Nuxt'], { cols: 2, indent: '' })
    const lines = out.split('\n')

    expect(lines).toHaveLength(3)
    expect(lines[0]).toContain('React')
    expect(lines[0]).toContain('Vue')
    expect(lines[2]).toContain('Nuxt')
  })

  it('pads all but the last column for alignment', () => {
    const out = columnsList(['ab', 'c'], { cols: 2, gap: 1, indent: '' })
    const [first] = out.split('\n')

    expect(first).toBe('ab c')
  })

  it('returns an empty string for no items', () => {
    expect(columnsList([])).toBe('')
  })
})

describe('printBanner', () => {
  it('renders statically when the stream is not a TTY', async () => {
    let out = ''
    const stream = {
      write: (s: string) => {
        out += s
      },
    } as any

    await printBanner({ lines: ['USEFUL LIBS'], subtitle: 'v1.0.0', animate: true, stream })

    expect(out).toContain('USEFUL LIBS')
    expect(out).toContain('v1.0.0')
    expect(out).not.toContain(HIDE_CURSOR)
  })

  it('renders statically when NO_COLOR is set even on a TTY stream', async () => {
    let out = ''
    const stream = {
      write: (s: string) => {
        out += s
      },
      isTTY: true,
    } as any
    process.env.NO_COLOR = '1'

    try {
      await printBanner({ lines: ['HELLO'], animate: true, stream })
      expect(out).toContain('HELLO')
      expect(out).not.toContain(HIDE_CURSOR)
    } finally {
      delete process.env.NO_COLOR
    }
  })

  it('animates a generated text banner on a TTY stream', async () => {
    let out = ''
    const stream = {
      write: (s: string) => {
        out += s
      },
      isTTY: true,
    } as any
    delete process.env.NO_COLOR

    await printBanner({ text: 'rl', animation: 'typing', subtitle: 'v9', stream })
    expect(out).toContain(HIDE_CURSOR)
    expect(out).toContain(SHOW_CURSOR)
    expect(out).toContain('v9')
  })

  it('runs a cyclic animation in a loop until stop() is called', async () => {
    let out = ''
    const stream = {
      write: (s: string) => {
        out += s
      },
      isTTY: true,
    } as any
    delete process.env.NO_COLOR

    const handle = (await printBanner({
      text: 'rl',
      animation: 'rainbow',
      loop: true,
      stream,
    })) as {
      stop: () => void
    }
    expect(typeof handle.stop).toBe('function')
    expect(out).toContain(HIDE_CURSOR)

    await new Promise(r => setTimeout(r, 30))
    expect(out).toMatch(/\x1b\[38;2;/) // frames are being emitted
    handle.stop()
    expect(out).toContain(SHOW_CURSOR)
  })
})

describe('padStart / padEnd', () => {
  it('padStart produces spaces by default', () => {
    expect(padStart(4)).toBe('    ')
    expect(padStart(0)).toBe('')
    expect(padStart(-2)).toBe('')
  })

  it('padStart produces tabs with { style: "tab" }', () => {
    expect(padStart(4, { style: 'tab' })).toBe('\t\t\t\t')
    expect(padStart(2, { style: 'tab' })).toBe('\t\t')
  })

  it('padEnd produces the same whitespace on the right', () => {
    expect(padEnd(3)).toBe('   ')
    expect(padEnd(2, { style: 'tab' })).toBe('\t\t')
  })

  it('integrates with template literals', () => {
    const line = 'hello'
    expect(`${padStart(4)}${line}`).toBe(`    ${line}`)
    expect(`${line}${padEnd(2)}x`).toBe('hello  x')
  })
})
