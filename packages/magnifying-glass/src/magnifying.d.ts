type CursorPos = { cursorX: number; cursorY: number }
export declare function magnifyingGlass(imgId: string, resultId: string): void
export declare function getCursorPos(e: MouseEvent | TouchEvent): CursorPos
export declare function moveLens(e: MouseEvent | TouchEvent): void

export type { CursorPos }
