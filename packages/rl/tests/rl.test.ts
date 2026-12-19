import { describe, it, expect, vi, beforeEach } from 'vitest'
import { RlError, Hooks } from '../index.js'

const mockAnswers = vi.hoisted(() => ['test'])

vi.mock('node:readline', () => ({
  createInterface: vi.fn(() => ({
    question: vi.fn((_query: string, cb: (a: string) => void) => cb(mockAnswers.shift() ?? '')),
    close: vi.fn(),
    on: vi.fn(),
    once: vi.fn(),
    write: vi.fn(),
  })),
}))

describe('Rl', () => {
  let Rl: typeof import('../index.js').Rl
  let rl: import('../index.js').Rl

  beforeEach(async () => {
    const mod = await import('../index.js')
    Rl = mod.Rl
    rl = new Rl({ input: {} as any, output: { write: vi.fn() } as any })
    mockAnswers.length = 0
    mockAnswers.push('test')
  })

  it('should create an instance', () => {
    expect(rl).toBeInstanceOf(Rl)
  })

  it('should ask a question and return answer', async () => {
    const answer = await rl.ask('What is your name?')
    expect(answer).toBe('test')
  })

  it('should reject menu with empty options', async () => {
    await expect(rl.menu('Pick:', [])).rejects.toThrow('Menu must have at least one option')
  })

  it('should support hooks', () => {
    const hook = {
      name: 'test-hook',
      onBeforeQuestion: vi.fn((p: string) => p),
      onAfterAnswer: vi.fn(),
    }
    rl.use(hook)
    expect(rl.removeHook('test-hook')).toBe(true)
    expect(rl.removeHook('nonexistent')).toBe(false)
  })

  it('should close', async () => {
    await expect(rl.close()).resolves.toBeUndefined()
  })

  it('should expose hookCount', () => {
    rl.use({ name: 'a' })
    rl.use({ name: 'b' })
    expect(rl.hookCount).toBe(2)
    rl.removeHook('a')
    expect(rl.hookCount).toBe(1)
  })
})

describe('RlError', () => {
  it('should be an instance of Error with a code', () => {
    const err = new RlError('Menu must have at least one option', 'EMPTY_MENU')
    expect(err).toBeInstanceOf(Error)
    expect(err).toBeInstanceOf(RlError)
    expect(err.name).toBe('RlError')
    expect(err.code).toBe('EMPTY_MENU')
    expect(err.message).toBe('Menu must have at least one option')
  })

  it('should default the code to CANCELLED', () => {
    const err = new RlError('Cancelled')
    expect(err.code).toBe('CANCELLED')
  })

  it('should reject empty menu with RlError EMPTY_MENU', async () => {
    const mod = await import('../index.js')
    const instance = new mod.Rl({ input: {} as any, output: { write: vi.fn() } as any })
    try {
      await instance.menu('Pick:', [])
      expect.unreachable('should have thrown')
    } catch (err) {
      expect(err).toBeInstanceOf(RlError)
      expect((err as RlError).code).toBe('EMPTY_MENU')
    }
  })
})

describe('Hooks', () => {
  let hooks: Hooks

  beforeEach(() => {
    hooks = new Hooks()
  })

  it('should register, count, and remove hooks', () => {
    hooks.use({ name: 'one' })
    hooks.use({ name: 'two' })
    expect(hooks.size).toBe(2)
    expect(hooks.removeHook('two')).toBe(true)
    expect(hooks.size).toBe(1)
    expect(hooks.removeHook('missing')).toBe(false)
  })

  it('should chain use()', () => {
    hooks.use({ name: 'a' }).use({ name: 'b' })
    expect(hooks.size).toBe(2)
  })

  it('should transform the prompt via onBeforeQuestion', async () => {
    hooks.use({
      name: 'decorator',
      onBeforeQuestion: p => `[ASK] ${p}`,
    })
    expect(await hooks.runBeforeQuestion('name?')).toBe('[ASK] name?')
  })

  it('should run all onBeforeQuestion hooks in order', async () => {
    hooks.use({ name: 'a', onBeforeQuestion: p => `${p}A` })
    hooks.use({ name: 'b', onBeforeQuestion: p => `${p}B` })
    expect(await hooks.runBeforeQuestion('x')).toBe('xAB')
  })

  it('should await async onAfterAnswer hooks', async () => {
    const spy = vi.fn()
    hooks.use({
      name: 'async',
      onAfterAnswer: async (answer, prompt) => {
        await Promise.resolve()
        spy(answer, prompt)
      },
    })
    await hooks.runAfterAnswer('42', 'num?')
    expect(spy).toHaveBeenCalledWith('42', 'num?')
  })

  it('should transform output via onBeforeRender', async () => {
    hooks.use({ name: 'decorator', onBeforeRender: o => `» ${o}` })
    expect(await hooks.runBeforeRender('hello')).toBe('» hello')
  })

  it('should await onBeforeClose hooks', async () => {
    const spy = vi.fn()
    hooks.use({
      name: 'closer',
      onBeforeClose: async () => {
        await Promise.resolve()
        spy()
      },
    })
    await hooks.runBeforeClose()
    expect(spy).toHaveBeenCalledTimes(1)
  })

  it('should dispatch keypresses to onKeypress hooks', () => {
    const spy = vi.fn()
    hooks.use({ name: 'keys', onKeypress: spy })
    hooks.runOnKeypress('\u0003')
    expect(spy).toHaveBeenCalledWith(
      expect.objectContaining({ name: 'c', ctrl: true }),
      expect.any(String),
    )
  })
})

describe('multiselect', () => {
  let Rl: typeof import('../index.js').Rl
  let rl: import('../index.js').Rl

  beforeEach(async () => {
    const mod = await import('../index.js')
    Rl = mod.Rl
    rl = new Rl({ input: {} as any, output: { write: vi.fn() } as any })
    mockAnswers.length = 0
    mockAnswers.push('test')
  })

  it('should reject multiselect with empty options', async () => {
    await expect(rl.multiselect('Pick:', [])).rejects.toThrow(
      'Multiselect must have at least one option',
    )
  })

  it('should confirm current selection in fallback mode (empty answer)', async () => {
    mockAnswers.length = 0
    mockAnswers.push('')
    const result = await rl.multiselect('Pick skills:', [
      { label: 'React', value: 'react' },
      { label: 'Vue', value: 'vue' },
      { label: 'Astro', value: 'astro' },
    ])
    expect(result).toEqual([])
  })

  it('should select all options via defaultChecked in fallback mode', async () => {
    mockAnswers.length = 0
    mockAnswers.push('')
    const result = await rl.multiselect(
      'Pick skills:',
      [
        { label: 'React', value: 'react' },
        { label: 'Vue', value: 'vue' },
        { label: 'Astro', value: 'astro' },
      ],
      { defaultChecked: true },
    )
    expect(result).toEqual(['react', 'vue', 'astro'])
  })

  it('should toggle options by number in fallback mode', async () => {
    mockAnswers.length = 0
    mockAnswers.push('1,3', '')
    const result = await rl.multiselect('Pick skills:', [
      { label: 'React', value: 'react' },
      { label: 'Vue', value: 'vue' },
      { label: 'Astro', value: 'astro' },
    ])
    expect(result).toEqual(['react', 'astro'])
  })

  it('should respect defaultChecked in fallback mode', async () => {
    mockAnswers.length = 0
    mockAnswers.push('')
    const result = await rl.multiselect(
      'Pick skills:',
      [
        { label: 'React', value: 'react' },
        { label: 'Vue', value: 'vue', checked: true },
        { label: 'Astro', value: 'astro' },
      ],
      { defaultChecked: false },
    )
    expect(result).toEqual(['vue'])
  })

  it('should respect disabled options in fallback mode', async () => {
    mockAnswers.length = 0
    mockAnswers.push('1,2', '')
    const result = await rl.multiselect('Pick skills:', [
      { label: 'React', value: 'react', disabled: true },
      { label: 'Vue', value: 'vue' },
      { label: 'Astro', value: 'astro' },
    ])
    expect(result).toEqual(['vue'])
  })

  it('should enforce min selection in fallback mode', async () => {
    mockAnswers.length = 0
    mockAnswers.push('', '1,2', '')
    const result = await rl.multiselect(
      'Pick skills:',
      [
        { label: 'React', value: 'react' },
        { label: 'Vue', value: 'vue' },
      ],
      { min: 1 },
    )
    expect(result).toEqual(['react', 'vue'])
  })
})

describe('multiselect interactive', () => {
  it('should clear the list on confirm and print selected count', async () => {
    const { Rl } = await import('../index.js')

    const listeners: Array<(d: Uint8Array) => void> = []
    const input = {
      isRaw: false,
      setRawMode: vi.fn(),
      resume: vi.fn(),
      pause: vi.fn(),
      on: (_ev: string, cb: (d: Uint8Array) => void) => listeners.push(cb),
      removeListener: vi.fn(),
      emit: (data: string) => listeners.forEach(cb => cb(Buffer.from(data))),
    }
    let out = ''
    const output = {
      write: (s: string) => {
        out += s
      },
      columns: 80,
    } as any

    const rl = new Rl({ input: input as any, output })
    const promise = rl.multiselect(
      'Pick:',
      [
        { label: 'React', value: 'react', hint: 'React' },
        { label: 'Vue', value: 'vue', hint: 'Vue' },
        { label: 'Astro', value: 'astro', hint: 'Astro' },
      ],
      { defaultChecked: true },
    )

    setImmediate(() => input.emit('\r'))
    const result = await promise
    await rl.close()

    expect(result).toEqual(['react', 'vue', 'astro'])
    expect(out).toContain('\x1b[4A\x1b[J')
    expect(out).toContain('❯ 3 selected')
    expect(out).not.toContain('Infinity')
  })

  it('should toggle with space and select all with a', async () => {
    const { Rl } = await import('../index.js')

    const listeners: Array<(d: Uint8Array) => void> = []
    const input = {
      isRaw: false,
      setRawMode: vi.fn(),
      resume: vi.fn(),
      pause: vi.fn(),
      on: (_ev: string, cb: (d: Uint8Array) => void) => listeners.push(cb),
      removeListener: vi.fn(),
      emit: (data: string) => listeners.forEach(cb => cb(Buffer.from(data))),
    }
    let out = ''
    const output = {
      write: (s: string) => {
        out += s
      },
      columns: 80,
    } as any

    const rl = new Rl({ input: input as any, output })
    const promise = rl.multiselect(
      'Pick:',
      [
        { label: 'React', value: 'react' },
        { label: 'Vue', value: 'vue' },
        { label: 'Astro', value: 'astro' },
      ],
      { defaultChecked: false },
    )

    setImmediate(() => {
      input.emit(' ') // toggle first
      input.emit('a') // select all
      input.emit('\r')
    })
    const result = await promise
    await rl.close()

    expect(result).toEqual(['react', 'vue', 'astro'])
    expect(out).toContain('confirm (1/3)')
    expect(out).toContain('confirm (3/3)')
  })

  it('should handle arrow keys split across multiple chunks', async () => {
    const { Rl } = await import('../index.js')

    const listeners: Array<(d: Uint8Array) => void> = []
    const input = {
      isRaw: false,
      setRawMode: vi.fn(),
      resume: vi.fn(),
      pause: vi.fn(),
      on: (_ev: string, cb: (d: Uint8Array) => void) => listeners.push(cb),
      removeListener: vi.fn(),
      emit: (data: string) => listeners.forEach(cb => cb(Buffer.from(data))),
    }
    let out = ''
    const output = {
      write: (s: string) => {
        out += s
      },
      columns: 80,
    } as any

    const rl = new Rl({ input: input as any, output })
    const promise = rl.multiselect(
      'Pick:',
      [
        { label: 'React', value: 'react' },
        { label: 'Vue', value: 'vue' },
        { label: 'Astro', value: 'astro' },
      ],
      { defaultChecked: true },
    )

    setImmediate(() => {
      input.emit('\x1b') // ESC alone (split)
      input.emit('[B') // rest of DOWN (split)
      input.emit('\x1b')
      input.emit('[B')
      input.emit(' ') // toggle the 3rd option off
      input.emit('\r')
    })
    const result = await promise
    await rl.close()

    expect(result).toEqual(['react', 'vue'])
    expect(out.indexOf('confirm (2/3)')).toBeGreaterThan(out.indexOf('confirm (3/3)'))
    expect(out).toContain('❯ ◼ Vue')
  })
})

function createFakeStreams() {
  const listeners: Array<(d: Uint8Array) => void> = []
  const input = {
    isRaw: false,
    setRawMode: vi.fn(),
    resume: vi.fn(),
    pause: vi.fn(),
    on: (_ev: string, cb: (d: Uint8Array) => void) => listeners.push(cb),
    removeListener: vi.fn(),
    emit: (data: string) => listeners.forEach(cb => cb(Buffer.from(data))),
  }
  let out = ''
  const output = {
    write: (s: string) => {
      out += s
    },
    columns: 80,
  } as any
  return {
    input,
    output,
    streams: {
      get out() {
        return out
      },
    },
  }
}

describe('multiselect navigation & shortcuts', () => {
  const OPTIONS = [
    { label: 'React', value: 'react' },
    { label: 'Vue', value: 'vue' },
    { label: 'Astro', value: 'astro' },
  ]

  it('wraps around by default (UP from first goes to last)', async () => {
    const { Rl } = await import('../index.js')
    const { input, output, streams } = createFakeStreams()

    const rl = new Rl({ input: input as any, output })
    const promise = rl.multiselect('Pick:', OPTIONS)

    setImmediate(() => {
      input.emit('\x1b[A') // UP from index 0 → wraps to Astro
      input.emit(' ')
      input.emit('\r')
    })
    const result = await promise
    await rl.close()

    expect(result).toEqual(['astro'])
    expect(streams.out).toContain('❯ ◼ Astro')
  })

  it('wraps around by default (DOWN from last goes to first)', async () => {
    const { Rl } = await import('../index.js')
    const { input, output } = createFakeStreams()

    const rl = new Rl({ input: input as any, output })
    const promise = rl.multiselect('Pick:', OPTIONS)

    setImmediate(() => {
      input.emit('\x1b[B') // DOWN ×2 → Astro
      input.emit('\x1b[B')
      input.emit('\x1b[B') // DOWN wraps → React
      input.emit(' ')
      input.emit('\r')
    })
    const result = await promise
    await rl.close()

    expect(result).toEqual(['react'])
  })

  it('clamps when wrap is disabled', async () => {
    const { Rl } = await import('../index.js')
    const { input, output, streams } = createFakeStreams()

    const rl = new Rl({ input: input as any, output })
    const promise = rl.multiselect('Pick:', OPTIONS, { wrap: false })

    setImmediate(() => {
      input.emit('\x1b[A') // UP at top → stays on React
      input.emit(' ')
      input.emit('\r')
    })
    const result = await promise
    await rl.close()

    expect(result).toEqual(['react'])
    expect(streams.out).toContain('❯ ◼ React')
  })

  it('supports vim keys j/k', async () => {
    const { Rl } = await import('../index.js')
    const { input, output, streams } = createFakeStreams()

    const rl = new Rl({ input: input as any, output })
    const promise = rl.multiselect('Pick:', OPTIONS)

    setImmediate(() => {
      input.emit('j') // → Vue
      input.emit('j') // → Astro
      input.emit('k') // → Vue
      input.emit(' ')
      input.emit('\r')
    })
    const result = await promise
    await rl.close()

    expect(result).toEqual(['vue'])
    expect(streams.out).toContain('❯ ◼ Vue')
  })

  it('applies custom shortcuts and renders them in the hints line', async () => {
    const { Rl } = await import('../index.js')
    const { input, output, streams } = createFakeStreams()

    const rl = new Rl({ input: input as any, output })
    const promise = rl.multiselect('Pick:', OPTIONS, {
      shortcuts: [
        { key: 'n', label: 'none', fn: () => [false, false, false] },
        { key: 'v', label: 'vue only', fn: opts => opts.map(o => o.value === 'vue') },
      ],
    })

    setImmediate(() => {
      input.emit('v')
      input.emit('\r')
    })
    const result = await promise
    await rl.close()

    expect(result).toEqual(['vue'])
    expect(streams.out).toContain('[n] none')
    expect(streams.out).toContain('[v] vue only')
  })

  it('shortcuts force disabled options back to unchecked', async () => {
    const { Rl } = await import('../index.js')
    const { input, output } = createFakeStreams()

    const rl = new Rl({ input: input as any, output })
    const promise = rl.multiselect(
      'Pick:',
      [
        { label: 'React', value: 'react' },
        { label: 'Vue', value: 'vue', disabled: true },
        { label: 'Astro', value: 'astro' },
      ],
      {
        shortcuts: [{ key: 'x', label: 'all', fn: () => [true, true, true] }],
      },
    )

    setImmediate(() => {
      input.emit('x')
      input.emit('\r')
    })
    const result = await promise
    await rl.close()

    expect(result).toEqual(['react', 'astro'])
  })

  it('user shortcuts take priority over j/k navigation', async () => {
    const { Rl } = await import('../index.js')
    const { input, output } = createFakeStreams()

    const rl = new Rl({ input: input as any, output })
    const promise = rl.multiselect('Pick:', OPTIONS, {
      defaultChecked: true,
      shortcuts: [{ key: 'j', label: 'clear', fn: () => [false, false, false] }],
    })

    setImmediate(() => {
      input.emit('j') // shortcut wins over "move down"
      input.emit('\r')
    })
    const result = await promise
    await rl.close()

    expect(result).toEqual([])
  })

  it('renders a blank line between groups', async () => {
    const { Rl } = await import('../index.js')
    const { input, output, streams } = createFakeStreams()

    const rl = new Rl({ input: input as any, output })
    const promise = rl.multiselect('Pick:', [
      { label: 'React', value: 'react', group: 'Frameworks' },
      { label: 'Vue', value: 'vue', group: 'Frameworks' },
      { label: 'Vite', value: 'vite', group: 'Tooling' },
    ])

    setImmediate(() => input.emit('\r'))
    await promise
    await rl.close()

    const plain = streams.out.replace(/\r/g, '').replace(/\x1b\[[0-9;]*[A-Za-z]/g, '')
    expect(plain).toContain('Frameworks')
    expect(plain).toMatch(/Vue\n\n\s*Tooling/)
  })

  it('hides the cursor during interaction and restores it on confirm', async () => {
    const { Rl } = await import('../index.js')
    const { input, output, streams } = createFakeStreams()

    const rl = new Rl({ input: input as any, output })
    const promise = rl.multiselect('Pick:', OPTIONS, { defaultChecked: true })

    setImmediate(() => input.emit('\r'))
    await promise
    await rl.close()

    expect(streams.out.startsWith('\x1b[?25l')).toBe(true)
    expect(streams.out).toContain('\x1b[?25h')
  })

  it('restores the cursor on cancel (ctrl-c)', async () => {
    const { Rl } = await import('../index.js')
    const { input, output, streams } = createFakeStreams()

    const rl = new Rl({ input: input as any, output })
    const promise = rl.multiselect('Pick:', OPTIONS)

    promise.catch(() => {})
    setImmediate(() => input.emit('\u0003'))
    await expect(promise).rejects.toMatchObject({ code: 'CANCELLED' })
    await rl.close()

    expect(streams.out).toContain('\x1b[?25h')
  })

  it('ignores keys arriving in the same chunk after enter (settled guard)', async () => {
    const { Rl } = await import('../index.js')
    const { input, output, streams } = createFakeStreams()

    const rl = new Rl({ input: input as any, output })
    const promise = rl.multiselect('Pick:', OPTIONS, { defaultChecked: true })

    setImmediate(() => input.emit('\r j')) // enter settles; rest of chunk ignored
    const result = await promise
    await rl.close()

    expect(result).toEqual(['react', 'vue', 'astro'])
    expect(streams.out.lastIndexOf('React')).toBeLessThan(streams.out.indexOf('3 selected'))
  })
})

describe('menu interactive', () => {
  const OPTIONS = [
    { label: 'One', value: 'one' },
    { label: 'Two', value: 'two' },
    { label: 'Three', value: 'three' },
  ]

  it('wraps around by default', async () => {
    const { Rl } = await import('../index.js')
    const { input, output, streams } = createFakeStreams()

    const rl = new Rl({ input: input as any, output })
    const promise = rl.menu('Choose:', OPTIONS)

    setImmediate(() => {
      input.emit('\x1b[A') // UP from first → Three
      input.emit('\r')
    })
    const result = await promise
    await rl.close()

    expect(result).toBe('three')
    expect(streams.out).toContain('❯ Three')
  })

  it('clamps when wrap is disabled', async () => {
    const { Rl } = await import('../index.js')
    const { input, output } = createFakeStreams()

    const rl = new Rl({ input: input as any, output })
    const promise = rl.menu('Choose:', OPTIONS, { wrap: false })

    setImmediate(() => {
      input.emit('\x1b[A') // stays on One
      input.emit('\r')
    })
    const result = await promise
    await rl.close()

    expect(result).toBe('one')
  })

  it('navigates with j/k and hides/restores the cursor', async () => {
    const { Rl } = await import('../index.js')
    const { input, output, streams } = createFakeStreams()

    const rl = new Rl({ input: input as any, output })
    const promise = rl.menu('Choose:', OPTIONS)

    setImmediate(() => {
      input.emit('j') // Two
      input.emit('j') // Three
      input.emit('k') // Two
      input.emit('\r')
    })
    const result = await promise
    await rl.close()

    expect(result).toBe('two')
    expect(streams.out.startsWith('\x1b[?25l')).toBe(true)
    expect(streams.out).toContain('\x1b[?25h')
  })
})
