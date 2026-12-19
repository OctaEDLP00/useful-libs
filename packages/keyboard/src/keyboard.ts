import type {
  Keyboard,
  KeyboardOptions,
  KeyboardTarget,
  ParsedShortcut,
  ShortcutEvent,
  ShortcutHandler,
} from './types.js'

function detectMac(): boolean {
  const nav = (globalThis as { navigator?: { platform?: string; userAgent?: string } }).navigator
  return /mac|iphone|ipad|darwin/i.test(`${nav?.platform ?? ''} ${nav?.userAgent ?? ''}`)
}

/**
 * Parses a `Ctrl+Shift+K` style combo (`Mod` excluded — it resolves
 * per platform in `createKeyboard`).
 *
 * @param combo - `+`-separated modifiers plus key (`Space` = `' '`).
 * @throws {Error} On unknown modifiers or missing keys.
 * @example
 * ```ts
 * parseShortcut('Ctrl+Shift+K') // { key: 'K', ctrl: true, shift: true, ... }
 * ```
 */
export function parseShortcut(combo: string): ParsedShortcut {
  const parts = combo
    .split('+')
    .map(part => part.trim())
    .filter(part => part !== '')
  const rawKey = parts.pop()
  if (!rawKey) throw new Error(`Invalid shortcut (missing key): "${combo}"`)
  const key = rawKey.toLowerCase() === 'space' ? ' ' : rawKey
  const parsed = { key, ctrl: false, shift: false, alt: false, meta: false }
  for (const part of parts) {
    switch (part.toLowerCase()) {
      case 'ctrl':
      case 'control':
        parsed.ctrl = true
        break
      case 'shift':
        parsed.shift = true
        break
      case 'alt':
        parsed.alt = true
        break
      case 'meta':
      case 'cmd':
      case 'command':
      case 'win':
        parsed.meta = true
        break
      default:
        throw new Error(`Unknown modifier "${part}" in "${combo}"`)
    }
  }
  return parsed
}

/**
 * Tests an event against a parsed combo (exact modifier match,
 * case-insensitive key).
 *
 * @param event - Key event.
 * @param shortcut - Parsed combo.
 */
export function matchShortcut(event: ShortcutEvent, shortcut: ParsedShortcut): boolean {
  return (
    event.key.toLowerCase() === shortcut.key.toLowerCase() &&
    event.ctrlKey === shortcut.ctrl &&
    event.shiftKey === shortcut.shift &&
    event.altKey === shortcut.alt &&
    event.metaKey === shortcut.meta
  )
}

/**
 * Creates a shortcut registry on a target (defaults to `globalThis`).
 *
 * `Mod` in combos resolves to `Meta` on macOS, `Ctrl` elsewhere
 * (overridable with `isMac`).
 *
 * @param options - Target, platform override and `preventDefault` flag.
 * @example
 * ```ts
 * const keyboard = createKeyboard()
 * keyboard.on('Mod+Shift+K', () => console.log('palette'))
 * ```
 */
export function createKeyboard(options: KeyboardOptions = {}): Keyboard {
  const target = options.target ?? (globalThis as unknown as KeyboardTarget)
  const isMac = options.isMac ?? detectMac()
  const preventDefault = options.preventDefault ?? true
  const entries = new Map<string, { shortcut: ParsedShortcut; handlers: Set<ShortcutHandler> }>()

  const normalize = (combo: string): { key: string; shortcut: ParsedShortcut } => {
    const resolved = combo
      .split('+')
      .map(part =>
        part.trim().toLowerCase() === 'mod' ?
          isMac ? 'meta'
          : 'ctrl'
        : part,
      )
      .join('+')
    return { key: resolved.toLowerCase(), shortcut: parseShortcut(resolved) }
  }

  const listener = (event: ShortcutEvent): void => {
    for (const { shortcut, handlers: set } of entries.values()) {
      if (!matchShortcut(event, shortcut)) continue
      if (preventDefault) event.preventDefault()
      for (const handler of [...set]) handler(event)
    }
  }
  target.addEventListener('keydown', listener)

  return {
    on(combo: string, handler: ShortcutHandler): () => void {
      const { key, shortcut } = normalize(combo)
      let entry = entries.get(key)
      if (!entry) {
        entry = { shortcut, handlers: new Set() }
        entries.set(key, entry)
      }
      entry.handlers.add(handler)
      return () => {
        entry.handlers.delete(handler)
      }
    },
    off(combo: string, handler?: ShortcutHandler): void {
      const { key } = normalize(combo)
      if (handler === undefined) {
        entries.delete(key)
        return
      }
      entries.get(key)?.handlers.delete(handler)
    },
    destroy(): void {
      entries.clear()
      target.removeEventListener('keydown', listener)
    },
  }
}
