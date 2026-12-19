/**
 * Splits text on a delimiter at depth 0, ignoring nested brackets.
 * @param body - Text to split.
 * @param delimiter - Separator character.
 * @returns Top-level parts.
 */
export function splitTopLevel(body: string, delimiter: string): Array<string> {
  const out: Array<string> = []
  let depth = 0
  let cur = ''
  for (let i = 0; i < body.length; i++) {
    const ch = body[i]
    if (ch === '{' || ch === '[' || ch === '<' || ch === '(') depth++
    else if (ch === '}' || ch === ']' || ch === '>' || ch === ')') depth--
    if (ch === delimiter && depth === 0) {
      out.push(cur)
      cur = ''
    } else {
      cur += ch
    }
  }
  if (cur.trim()) out.push(cur)
  return out
}
