import type { HtmlNode } from '../../types.js'

/**
 * Finds the last open-tag index on the parse stack.
 * @param stack - Stack of open nodes.
 * @param tag - Tag name to find.
 * @returns Stack index, or `-1` when not found.
 */
export function lastIndexOfTag(stack: Array<HtmlNode>, tag: string): number {
  for (let i = stack.length - 1; i >= 0; i--) {
    if (stack[i].tag === tag) return i
  }
  return -1
}
