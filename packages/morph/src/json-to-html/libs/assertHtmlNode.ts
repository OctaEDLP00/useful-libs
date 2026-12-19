import type { HtmlNode } from '../../types.js'

/**
 * Asserts a value is an {@link HtmlNode} object.
 * @param node - Value to check.
 */
export function assertHtmlNode(node: unknown): asserts node is HtmlNode {
  if (typeof node !== 'object' || node === null) {
    throw new TypeError('JSONtoHTML: expected an object node, got ' + typeof node)
  }
}
