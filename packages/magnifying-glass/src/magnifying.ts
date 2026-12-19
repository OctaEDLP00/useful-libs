/** Cursor position in px relative to the image. */
type CursorPos = { cursorX: number; cursorY: number }

/** Lens options for the magnifier. */
interface MagnifyingOptions {
  /** Zoom multiplier. Default `2`. */
  zoom?: number
  /** Lens diameter in px. Default `150`. */
  lensSize?: number
  /** Extra CSS overrides applied to the lens element. */
  lensStyle?: Partial<CSSStyleDeclaration>
  /** */
  lensFormat: 'circle' | 'square'
}

/** Handle returned when the magnifier is attached. */
interface ReturnMagnifyingGlass {
  /** Removes the lens and detaches listeners. */
  destroy(): void
  /** Reserved update hook (currently a no-op). */
  update(options: Partial<MagnifyingOptions>): void
}

export type { CursorPos, MagnifyingOptions, ReturnMagnifyingGlass }
