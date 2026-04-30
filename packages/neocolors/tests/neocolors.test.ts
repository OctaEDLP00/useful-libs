import { describe, it, expect } from 'vitest'
import { Neocolors } from '../src/neocolors.js'

describe('NeocolorsImpl', () => {
  it('returns raw string by default', () => {
    const c = new Neocolors('hello')
    expect(c.toString()).toBe('hello')
  })

  it('applies foreground color', () => {
    const c = new Neocolors('hello').red()
    expect(c.toString()).toBe('\u001b[31mhello\u001b[39m')
  })

  it('applies background color', () => {
    const c = new Neocolors('hello').bgBlue()
    expect(c.toString()).toBe('\u001b[44mhello\u001b[49m')
  })

  it('applies modifier', () => {
    const c = new Neocolors('hello').bold()
    expect(c.toString()).toBe('\u001b[1mhello\u001b[22m')
  })

  it('chains styles correctly', () => {
    const c = new Neocolors('hello').red().bold()
    expect(c.toString()).toBe('\u001b[1m\u001b[31mhello\u001b[39m\u001b[22m')
  })

  it('supports ANSI custom code', () => {
    const c = new Neocolors('hello').custom([31, 39])
    expect(c.toString()).toBe('\u001b[31mhello\u001b[39m')
  })

  it('supports color(name)', () => {
    const c = new Neocolors('hello').color('green')
    expect(c.toString()).toBe('\u001b[32mhello\u001b[39m')
  })

  it('supports bg(name)', () => {
    const c = new Neocolors('hello').bg('bgRed')
    expect(c.toString()).toBe('\u001b[41mhello\u001b[49m')
  })
})

describe('Hex colors', () => {
  it('applies hex foreground', () => {
    const c = new Neocolors('hello').hex('#ff0000')
    expect(c.toString()).toBe('\u001b[38;2;255;0;0mhello\u001b[0m')
  })

  it('applies hex background', () => {
    const c = new Neocolors('hello').hexBg('#00ff00')
    expect(c.toString()).toBe('\u001b[48;2;0;255;0mhello\u001b[0m')
  })
})

describe('NO_COLOR', () => {
  it('disables colors when NO_COLOR is set', () => {
    process.env.NO_COLOR = 'true'
    const c = new Neocolors('hello').red().bold()
    expect(c.toString()).toBe('hello')
  })
})
