import { describe, it, expect, vi, afterEach } from 'vitest'
import { loading, SPINNERS, BRAILLE_LEVELS, createRandomBrailleGenerator } from '../index.js'

describe('loading', () => {
  let writes: Array<string> = []

  const stream = {
    isTTY: true,
    write: (s: string) => {
      writes.push(s)
    },
  } as any

  afterEach(() => {
    vi.useRealTimers()
    writes = []
  })

  it('exports known spinner styles', () => {
    expect(SPINNERS.npm.length).toBeGreaterThan(0)
    expect(SPINNERS.docker.length).toBeGreaterThan(0)
    expect(SPINNERS.line).toEqual(['-', '\\', '|', '/'])
    expect(SPINNERS.bar.length).toBeGreaterThan(0)
    expect(SPINNERS.clock.length).toBe(12)
  })

  it('renders a frame on start', () => {
    const spin = loading({ text: 'working', stream })
    spin.start()
    expect(writes.join('')).toContain('working')
    expect(writes.join('')).toContain('⠋')
  })

  it('advances frames over time', () => {
    vi.useFakeTimers()
    const spin = loading({ text: 't', stream, interval: 10 })
    spin.start()
    const first = writes.join('')
    vi.advanceTimersByTime(10)
    const second = writes.join('')
    expect(first).not.toBe(second)
    spin.stop()
  })

  it('uses custom frames', () => {
    const spin = loading({ text: 'custom', stream, frames: ['A', 'B'] })
    spin.start()
    expect(writes.join('')).toContain('A')
    spin.stop()
  })

  it('uses docker style', () => {
    const spin = loading({ text: 'pull', stream, style: 'docker' })
    spin.start()
    expect(writes.join('')).toContain('[=')
    spin.stop()
  })

  it('stop clears the line', () => {
    const spin = loading({ text: 'x', stream })
    spin.start()
    spin.stop()
    expect(writes.at(-1)).toBe('\r\x1B[K')
  })

  it('succeed prints a green checkmark', () => {
    const spin = loading({ text: 'task', stream })
    spin.start()
    spin.succeed()
    expect(writes.join('')).toContain('✔')
    expect(writes.join('')).toContain('task')
  })

  it('fail prints a red cross', () => {
    const spin = loading({ text: 'task', stream })
    spin.start()
    spin.fail()
    expect(writes.join('')).toContain('✖')
  })

  it('updateText changes the message', () => {
    const spin = loading({ text: 'first', stream })
    spin.updateText('second')
    spin.start()
    expect(writes.join('')).toContain('second')
    spin.stop()
  })

  it('start is idempotent', () => {
    vi.useFakeTimers()
    const spin = loading({ text: 'x', stream, interval: 10 })
    spin.start()
    spin.start()
    const before = writes.length
    vi.advanceTimersByTime(10)
    expect(writes.length - before).toBeLessThanOrEqual(2)
    spin.stop()
  })

  it('stop with message writes it', () => {
    const spin = loading({ text: 'x', stream })
    spin.start()
    spin.stop('done!')
    expect(writes.join('')).toContain('done!')
  })

  it('includes brailleFill in SPINNERS', () => {
    expect(SPINNERS.brailleFill).toEqual([])
    expect(BRAILLE_LEVELS).toEqual(['⣀', '⣤', '⣶', '⣿'])
  })

  it('generates bracket-wrapped braille rows of the requested size', () => {
    const next = createRandomBrailleGenerator(7)
    for (let i = 0; i < 50; i++) {
      const frame = next()
      expect(frame).toMatch(/^\[(⣀|⣤|⣶|⣿)( (⣀|⣤|⣶|⣿))*\]$/)
    }
  })

  it('honours a custom column count', () => {
    const next = createRandomBrailleGenerator(4)
    const frame = next()
    const columns = frame.slice(1, -1).split(' ')
    expect(columns).toHaveLength(4)
  })

  it('renders dynamic brailleFill frames at runtime', () => {
    vi.useFakeTimers()
    const spin = loading({ text: 'eq', stream, style: 'brailleFill', columns: 3, interval: 10 })
    spin.start()
    expect(writes.join('')).toMatch(/\[(⣀|⣤|⣶|⣿)( (⣀|⣤|⣶|⣿)){2}\]/)
    const first = writes.join('')
    vi.advanceTimersByTime(10)
    const second = writes.join('')
    expect(second).toMatch(/\[(⣀|⣤|⣶|⣿)( (⣀|⣤|⣶|⣿)){2}\]/)
    expect(first).not.toBe(second)
    spin.stop()
  })
})
