import { COLLAPSE_WS, HARD_BLOCKED, VOID_ELEMENTS } from '../const.js'
import type { HtmlNode, HtmlToJsonOptions, JsonToHtmlOptions } from '../types.js'
import { assertHtmlNode } from './libs/assertHtmlNode.js'
import { lastIndexOfTag } from './libs/lastIndexOfTag.js'
import { parseAttrs } from './libs/parseAttrs.js'
import { renderNode } from './libs/renderNode.js'

// ---------------------------------------------------------------------------
// HTML <-> JSON
// ---------------------------------------------------------------------------

/**
 * Parse an HTML string into a JSON tree, applying XSS-oriented sanitization
 * on the fly.
 *
 * @param html - The HTML string to parse.
 * @param options - Sanitization options.
 * @returns The root `#document` node.
 *
 * @example
 * ```ts
 * HTMLtoJSON('<p class="a">Hi <b>there</b></p>')
 * // => { tag: '#document', children: [{ tag: 'p', attrs: {class:'a'},
 * //      children: [{tag:'#text',text:'Hi '},{tag:'b',children:[{tag:'#text',text:'there'}]}] }] }
 * ```
 */
export function HTMLtoJSON(html: string, options: HtmlToJsonOptions = {}): HtmlNode {
  const root: HtmlNode = { tag: '#document', children: [] }
  if (!html) return root

  const sanitize = options.sanitize ?? false
  const collapseWhitespace = options.collapseWhitespace ?? true
  const stack: Array<HtmlNode> = [root]
  const source = html
  let blockedDepth = 0

  const isAllowed = (tag: string): boolean => {
    if (options.blockTags?.includes(tag)) return false
    if (options.allowTags && options.allowTags.length > 0 && !options.allowTags.includes(tag)) {
      return false
    }
    if (sanitize && HARD_BLOCKED.includes(tag)) return false
    return true
  }

  const text = (raw: string): void => {
    if (blockedDepth > 0) return
    const node = stack[stack.length - 1]
    const value = collapseWhitespace ? raw.replace(COLLAPSE_WS, ' ') : raw
    if (!value.trim()) return
    const current = node.children[node.children.length - 1]
    if (current && current.tag === '#text') {
      current.text = (current.text ?? '') + value
    } else {
      node.children.push({ tag: '#text', text: value, children: [] })
    }
  }

  const re = /<(\/?)([a-zA-Z][a-zA-Z0-9-_]*)((?:\s+[^<>]*?)?)\s*(\/?)>|([^<]+)/g
  let match: RegExpExecArray | null
  while ((match = re.exec(source)) !== null) {
    const [, closing, rawTag, attrsStr, selfClose, textNode] = match
    if (textNode !== undefined) {
      text(textNode)
      continue
    }

    const tag = rawTag.toLowerCase()

    if (closing) {
      // walk up to find the matching open tag
      const openIdx = lastIndexOfTag(stack, tag)
      if (openIdx >= 0) {
        while (stack.length > openIdx) stack.pop()
      }
      if (blockedDepth > 0) blockedDepth--
      continue
    }

    const isAllowedTag = isAllowed(tag)
    const isVoid = VOID_ELEMENTS.has(tag)
    if (isVoid || selfClose) {
      if (!isAllowedTag) continue
      const node: HtmlNode = { tag, children: [] }
      const attrs = parseAttrs(attrsStr)
      if (attrs && Object.keys(attrs).length > 0) node.attrs = attrs
      stack[stack.length - 1].children.push(node)
      continue
    }

    if (isAllowedTag) {
      const node: HtmlNode = { tag, children: [] }
      const attrs = parseAttrs(attrsStr)
      if (attrs && Object.keys(attrs).length > 0) node.attrs = attrs
      stack[stack.length - 1].children.push(node)
      stack.push(node)
    } else {
      blockedDepth++
    }
  }

  return root
}

/**
 * Serialize a JSON tree produced by {@link HTMLtoJSON} back into HTML.
 *
 * @param node - A root `#document`/`#fragment` node or a single element node.
 * @param options - Serialization options.
 * @returns The HTML string.
 *
 * @example
 * ```ts
 * JSONtoHTML({ tag: 'p', children: [{ tag: '#text', text: 'Hi' }] }) // => '<p>Hi</p>'
 * ```
 */
export function JSONtoHTML(node: HtmlNode, options: JsonToHtmlOptions = {}): string {
  if (!options.noValidate) assertHtmlNode(node)

  const voidSet = VOID_ELEMENTS
  // A document/fragment renders its children; any other node renders itself.
  if (node.tag === '#document' || node.tag === '#fragment') {
    let out = ''
    for (const child of node.children ?? []) out += renderNode(child, voidSet)
    return out
  }
  return renderNode(node, voidSet)
}
