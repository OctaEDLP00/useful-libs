import type { HtmlNode } from '../../types.js'
import { escapeAttr } from './escapeAttr.js'
import { escapeText } from './escapeText.js'

/**
 * Renders one {@link HtmlNode} to an HTML string.
 * @param node - Node to render.
 * @param voidSet - Tags rendered without a closing tag.
 * @returns HTML string.
 */
export function renderNode(node: HtmlNode, voidSet: Set<string>): string {
  if (node.tag === '#text') return escapeText(node.text ?? '')
  if (node.tag === '#document' || node.tag === '#fragment') {
    let out = ''
    for (const child of node.children ?? []) out += renderNode(child, voidSet)
    return out
  }

  let attrs = ''
  if (node.attrs) {
    for (const [k, v] of Object.entries(node.attrs)) {
      attrs += ` ${k}="${escapeAttr(v)}"`
    }
  }

  if (voidSet.has(node.tag)) return `<${node.tag}${attrs}>`

  const children = node.children ?? []
  const inner = children.length === 0 ? '' : children.map(c => renderNode(c, voidSet)).join('')

  return `<${node.tag}${attrs}>${inner}</${node.tag}>`
}
