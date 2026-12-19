import { describe, it, expect, vi } from 'vitest'
import { parseShortcut, createKeyboard } from '../index.js'
import type { ShortcutEvent } from '../index.js'

function fakeTarget() {
  const listeners = new Map<string, Set<(event: ShortcutEvent) => void>>()
  return {
    listeners,
    addEventListener(type: string, handler: (event: ShortcutEvent) => void): void {
      let set = listeners.get(type)
      if (!set) {
        set = new Set()
        listeners.set(type, set)
      }
      set.add(handler)
    },
    removeEventListener(type: string, handler: (event: ShortcutEvent) => void): void {
      listeners.get(type)?.delete(handler)
    },
    dispatch(event: ShortcutEvent): void {
      for (const handler of [...(listeners.get('keydown') ?? [])]) handler(event)
    },
  }
}

function keyEvent(overrides: Partial<ShortcutEvent> = {}): ShortcutEvent {
  return {
    key: 'k',
    ctrlKey: false,
    shiftKey: false,
    altKey: false,
    metaKey: false,
    preventDefault: vi.fn(),
    ...overrides,
  }
}

describe('parseShortcut', () => {
  it('should parse modifiers and key', () => {
    expect(parseShortcut('Ctrl+Shift+K')).toEqual({
      key: 'K',
      ctrl: true,
      shift: true,
      alt: false,
      meta: false,
    })
    expect(parseShortcut('Escape')).toEqual({
      key: 'Escape',
      ctrl: false,
      shift: false,
      alt: false,
      meta: false,
    })
  })

  it('should accept modifier aliases and Space', () => {
    expect(parseShortcut('cmd+Space').meta).toBe(true)
    expect(parseShortcut('Space').key).toBe(' ')
    expect(parseShortcut('control+s').ctrl).toBe(true)
  })

  it('should reject unknown modifiers and empty keys', () => {
    expect(() => parseShortcut('Foo+S')).toThrow('Unknown modifier')
    expect(() => parseShortcut('Mod+K')).toThrow('Unknown modifier')
    expect(() => parseShortcut('')).toThrow()
    expect(() => parseShortcut('+')).toThrow()
  })
})

describe('createKeyboard', () => {
  it('should fire on exact matches only', () => {
    const target = fakeTarget()
    const keyboard = createKeyboard({ target })
    const fn = vi.fn()
    keyboard.on('Ctrl+S', fn)
    target.dispatch(keyEvent({ key: 's', ctrlKey: true }))
    target.dispatch(keyEvent({ key: 's', ctrlKey: true, shiftKey: true }))
    target.dispatch(keyEvent({ key: 's' }))
    expect(fn).toHaveBeenCalledTimes(1)
  })

  it('should preventDefault on match by default', () => {
    const target = fakeTarget()
    const keyboard = createKeyboard({ target })
    keyboard.on('Escape', vi.fn())
    const event = keyEvent({ key: 'Escape' })
    target.dispatch(event)
    expect(event.preventDefault).toHaveBeenCalledTimes(1)
  })

  it('should skip preventDefault when disabled', () => {
    const target = fakeTarget()
    const keyboard = createKeyboard({ target, preventDefault: false })
    keyboard.on('Escape', vi.fn())
    const event = keyEvent({ key: 'Escape' })
    target.dispatch(event)
    expect(event.preventDefault).not.toHaveBeenCalled()
  })

  it('should resolve Mod per platform', () => {
    const macTarget = fakeTarget()
    const mac = createKeyboard({ target: macTarget, isMac: true })
    const macFn = vi.fn()
    mac.on('Mod+K', macFn)
    macTarget.dispatch(keyEvent({ key: 'k', metaKey: true }))
    macTarget.dispatch(keyEvent({ key: 'k', ctrlKey: true }))
    expect(macFn).toHaveBeenCalledTimes(1)

    const pcTarget = fakeTarget()
    const pc = createKeyboard({ target: pcTarget, isMac: false })
    const pcFn = vi.fn()
    pc.on('Mod+K', pcFn)
    pcTarget.dispatch(keyEvent({ key: 'k', ctrlKey: true }))
    pcTarget.dispatch(keyEvent({ key: 'k', metaKey: true }))
    expect(pcFn).toHaveBeenCalledTimes(1)
  })

  it('should remove handlers via off, handle and destroy', () => {
    const target = fakeTarget()
    const keyboard = createKeyboard({ target })
    const a = vi.fn()
    const b = vi.fn()
    keyboard.on('a', a)
    keyboard.on('a', b)
    keyboard.off('a', a)
    target.dispatch(keyEvent({ key: 'a' }))
    expect(a).not.toHaveBeenCalled()
    expect(b).toHaveBeenCalledTimes(1)

    const off = keyboard.on('b', b)
    off()
    keyboard.off('a')
    target.dispatch(keyEvent({ key: 'a' }))
    target.dispatch(keyEvent({ key: 'b' }))
    expect(b).toHaveBeenCalledTimes(1)

    keyboard.destroy()
    expect(target.listeners.get('keydown')?.size ?? 0).toBe(0)
  })
})
