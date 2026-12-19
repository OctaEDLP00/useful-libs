/** Minimal key-event surface shortcuts rely on (real `KeyboardEvent` fits). */
interface ShortcutEvent {
  readonly key: string
  readonly ctrlKey: boolean
  readonly shiftKey: boolean
  readonly altKey: boolean
  readonly metaKey: boolean
  preventDefault(): void
}

/** Parsed `Ctrl+Shift+K` style combo. */
interface ParsedShortcut {
  readonly key: string
  readonly ctrl: boolean
  readonly shift: boolean
  readonly alt: boolean
  readonly meta: boolean
}

/** Event target accepting a `keydown` listener. */
interface KeyboardTarget {
  addEventListener(type: 'keydown', handler: (event: ShortcutEvent) => void): void
  removeEventListener(type: 'keydown', handler: (event: ShortcutEvent) => void): void
}

/** Options accepted by `createKeyboard`. */
interface KeyboardOptions {
  /** Listener target (defaults to `globalThis`). */
  target?: KeyboardTarget
  /** Force platform for `Mod` (auto-detected when omitted). */
  isMac?: boolean
  /** Call `preventDefault` on match. @default true */
  preventDefault?: boolean
}

/** Shortcut handler receiving the matched event. */
type ShortcutHandler = (event: ShortcutEvent) => void

/** Keyboard instance created by `createKeyboard`. */
interface Keyboard {
  /**
   * Registers a combo, returning an unsubscribe function.
   *
   * @param combo - Like `'Ctrl+Shift+K'` (`Mod` resolves per platform).
   * @param handler - Called on exact matches.
   */
  on(combo: string, handler: ShortcutHandler): () => void
  /**
   * Removes one handler, or every handler of the combo.
   *
   * @param combo - Combo to clear.
   * @param handler - Specific handler (all when omitted).
   */
  off(combo: string, handler?: ShortcutHandler): void
  /** Removes every handler and detaches from the target. */
  destroy(): void
}

export type {
  ShortcutEvent,
  ParsedShortcut,
  KeyboardTarget,
  KeyboardOptions,
  ShortcutHandler,
  Keyboard,
}
