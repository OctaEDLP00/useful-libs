import { describe, it, expect, afterEach } from 'vitest'
import { Neocolors, setColorEnabled, colorize } from '../src/neocolors.js'

describe('Neocolors - chaining & coercion', () => {
  it('red() returns a Neocolors that auto-coerces to string', () => {
    const result = new Neocolors('hello').red()
    expect(String(result)).toBe('\u001b[31mhello\u001b[39m')
    expect(`${result}`).toBe('\u001b[31mhello\u001b[39m')
  })

  it('bold() chains after red()', () => {
    const result = new Neocolors('hello').red().bold()
    expect(String(result)).toBe('\u001b[1m\u001b[31mhello\u001b[39m\u001b[22m')
  })

  it('white() overrides previous fg color', () => {
    const result = new Neocolors('hello').red().white()
    expect(String(result)).toBe('\u001b[37mhello\u001b[39m')
  })

  it('bgWhite() does not remove fg color', () => {
    const result = new Neocolors('hello').red().bgWhite()
    const str = String(result)
    expect(str).toContain('\u001b[31m')
    expect(str).toContain('\u001b[47m')
  })

  it('bgBlue() overrides previous bg color', () => {
    const result = new Neocolors('hello').bgRed().bgBlue()
    expect(String(result)).toBe('\u001b[44mhello\u001b[49m')
  })

  it('modifiers accumulate', () => {
    const result = new Neocolors('hello').bold().italic()
    const str = String(result)
    expect(str).toContain('\u001b[1m')
    expect(str).toContain('\u001b[3m')
  })

  it('toString() returns raw when disabled', () => {
    process.env.NO_COLOR = 'true'
    setColorEnabled(null)
    const result = new Neocolors('hello').red().bold()
    expect(result.toString()).toBe('hello')
    delete process.env.NO_COLOR
    setColorEnabled(null)
  })

  it('hex() applies truecolor', () => {
    const result = new Neocolors('hello').hex('#ff0000')
    expect(String(result)).toBe('\u001b[38;2;255;0;0mhello\u001b[0m')
  })

  it('hex() overrides previous fg color', () => {
    const result = new Neocolors('hello').red().hex('#00ff00')
    expect(String(result)).toBe('\u001b[38;2;0;255;0mhello\u001b[0m')
  })

  it('hexBg() applies truecolor background', () => {
    const result = new Neocolors('hello').hexBg('#00ff00')
    expect(String(result)).toBe('\u001b[48;2;0;255;0mhello\u001b[0m')
  })

  it('color() applies named color', () => {
    const result = new Neocolors('hello').color('green')
    expect(String(result)).toBe('\u001b[32mhello\u001b[39m')
  })

  it('color() overrides previous fg', () => {
    const result = new Neocolors('hello').red().color('blue')
    expect(String(result)).toBe('\u001b[34mhello\u001b[39m')
  })

  it('bg(name) applies background by ANSI key name', () => {
    const result = new Neocolors('hello').bg('bgRed')
    expect(String(result)).toBe('\u001b[41mhello\u001b[49m')
  })

  it('custom() applies raw ANSI code', () => {
    const result = new Neocolors('hello').custom([31, 39])
    expect(String(result)).toBe('\u001b[31mhello\u001b[39m')
  })
})

describe('Neocolors - template literal', () => {
  it('works in template literals', () => {
    const msg = `Status: ${new Neocolors('OK').green()}`
    expect(msg).toBe('Status: \u001b[32mOK\u001b[39m')
  })
})

describe('NO_COLOR', () => {
  afterEach(() => {
    delete process.env.NO_COLOR
    setColorEnabled(null)
  })

  it('disables colors when NO_COLOR is set', () => {
    process.env.NO_COLOR = 'true'
    const result = new Neocolors('hello').red()
    expect(String(result)).toBe('hello')
  })

  it('re-enables colors when NO_COLOR is cleared', () => {
    delete process.env.NO_COLOR
    setColorEnabled(null)
    const result = new Neocolors('hello').red()
    expect(String(result)).toBe('\u001b[31mhello\u001b[39m')
  })
})

describe('colorize utility', () => {
  it('wraps text with ANSI codes', () => {
    expect(colorize('hello', [31, 39])).toBe('\u001b[31mhello\u001b[39m')
  })

  it('returns raw text when color disabled', () => {
    process.env.NO_COLOR = 'true'
    expect(colorize('hello', [31, 39])).toBe('hello')
    delete process.env.NO_COLOR
  })
})
