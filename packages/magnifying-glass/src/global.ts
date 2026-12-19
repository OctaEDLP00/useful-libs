import type { MagnifyingGlassElement } from './magnifying-glass.ts'

declare global {
  interface Window {
    /** Magnifying glass custom element class. */
    MagnifyingGlassElement: typeof MagnifyingGlassElement
  }

  interface HTMLElementTagNameMap {
    /** `<magnifying-glass>` tag mapping. */
    'magnifying-glass': MagnifyingGlassElement
  }
}

export {}
