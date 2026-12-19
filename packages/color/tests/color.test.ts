import { describe, it, expect } from 'vitest'
import { hexToRgb, rgbToHex, rgbToHsl, hslToRgb, luminance, contrastRatio } from '../index.js'

describe('hexToRgb', () => {
  it('should parse 6-digit hex with or without hash', () => {
    expect(hexToRgb('#ff0000')).toEqual({ r: 255, g: 0, b: 0 })
    expect(hexToRgb('00ff00')).toEqual({ r: 0, g: 255, b: 0 })
    expect(hexToRgb('#ABCDEF')).toEqual({ r: 171, g: 205, b: 239 })
  })

  it('should expand 3-digit shorthand', () => {
    expect(hexToRgb('#abc')).toEqual({ r: 170, g: 187, b: 204 })
    expect(hexToRgb('fff')).toEqual({ r: 255, g: 255, b: 255 })
  })

  it('should throw on invalid input', () => {
    expect(() => hexToRgb('xyz')).toThrow()
    expect(() => hexToRgb('#12')).toThrow()
    expect(() => hexToRgb('')).toThrow()
  })
})

describe('rgbToHex', () => {
  it('should serialize channels as lowercase hex', () => {
    expect(rgbToHex({ r: 255, g: 0, b: 0 })).toBe('#ff0000')
    expect(rgbToHex({ r: 0, g: 0, b: 0 })).toBe('#000000')
  })

  it('should round and clamp channels', () => {
    expect(rgbToHex({ r: 254.6, g: -5, b: 300 })).toBe('#ff00ff')
  })
})

describe('rgbToHsl / hslToRgb', () => {
  it('should convert primary colors', () => {
    expect(rgbToHsl({ r: 255, g: 0, b: 0 })).toEqual({ h: 0, s: 100, l: 50 })
    expect(rgbToHsl({ r: 255, g: 255, b: 255 })).toEqual({ h: 0, s: 0, l: 100 })
    expect(rgbToHsl({ r: 0, g: 0, b: 0 })).toEqual({ h: 0, s: 0, l: 0 })
  })

  it('should round-trip through both spaces', () => {
    const rgb = { r: 70, g: 130, b: 180 }
    const back = hslToRgb(rgbToHsl(rgb))
    expect(Math.abs(back.r - rgb.r)).toBeLessThanOrEqual(1)
    expect(Math.abs(back.g - rgb.g)).toBeLessThanOrEqual(1)
    expect(Math.abs(back.b - rgb.b)).toBeLessThanOrEqual(1)
    expect(hslToRgb({ h: 0, s: 100, l: 50 })).toEqual({ r: 255, g: 0, b: 0 })
  })
})

describe('luminance / contrastRatio', () => {
  it('should compute WCAG endpoints', () => {
    expect(luminance({ r: 0, g: 0, b: 0 })).toBe(0)
    expect(luminance({ r: 255, g: 255, b: 255 })).toBe(1)
    expect(contrastRatio({ r: 0, g: 0, b: 0 }, { r: 255, g: 255, b: 255 })).toBe(21)
  })

  it('should be one for identical colors and order-independent', () => {
    const gray = { r: 119, g: 119, b: 119 }
    expect(contrastRatio(gray, gray)).toBe(1)
    const a = { r: 255, g: 255, b: 255 }
    const b = { r: 0, g: 0, b: 0 }
    expect(contrastRatio(a, b)).toBe(contrastRatio(b, a))
  })
})
