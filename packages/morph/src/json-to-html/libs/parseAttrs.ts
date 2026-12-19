import { VALID_ATTR } from '../../const.js'

/**
 * Parses an HTML tag attribute string into a key/value map.
 * @param attrsStr - Raw attribute string from the tag.
 * @returns Attribute map, or `undefined` when no attributes are found.
 */
export function parseAttrs(attrsStr: string): Record<string, string> | undefined {
  const out: Record<string, string> = {}
  const re = /([a-zA-Z_:][-a-zA-Z0-9_:.]*)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'=<>`]+)))?/g
  let m: RegExpExecArray | null
  let found = false
  while ((m = re.exec(attrsStr)) !== null) {
    if (!m[1]) continue
    found = true
    const name = m[1]
    if (!VALID_ATTR.test(name)) continue
    out[name] = m[2] ?? m[3] ?? m[4] ?? ''
  }
  return found ? out : undefined
}
