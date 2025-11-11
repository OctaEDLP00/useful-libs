type CursorPos = { cursorX: number; cursorY: number }

interface MagnifyingOptions {
  zoom?: number
  lensSize?: number
  lensStyle?: Partial<CSSStyleDeclaration>
}

interface ReturnMagnifyingGlass {
  destroy: () => void
}

declare function magnifyingGlass(
  $img: HTMLImageElement,
  options: MagnifyingOptions,
): ReturnMagnifyingGlass

export { CursorPos, MagnifyingOptions, ReturnMagnifyingGlass }
