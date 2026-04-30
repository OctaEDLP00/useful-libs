type CursorPos = { cursorX: number; cursorY: number }

interface MagnifyingOptions {
  zoom?: number
  lensSize?: number
  lensStyle?: Partial<CSSStyleDeclaration>
}

interface ReturnMagnifyingGlass {
  destroy(): void
  update(options: Partial<MagnifyingOptions>): void
}

declare function magnifyingGlass(
  $img: HTMLImageElement,
  options: MagnifyingOptions,
): ReturnMagnifyingGlass

export default magnifyingGlass
export type { CursorPos, MagnifyingOptions, ReturnMagnifyingGlass }
