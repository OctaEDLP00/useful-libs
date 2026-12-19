/**
 * Split a TS object-literal body into top-level entries on `;` or newline at
 * depth 0, so both `{ a: number; b: string }` and multiline output parse.
 * @param body - Object body without outer braces.
 * @returns Top-level entries.
 */
export function splitObjectBody(body: string): Array<string> {
  const out: Array<string> = []
  let depth = 0
  let cur = ''
  for (let i = 0; i < body.length; i++) {
    const ch = body[i]
    if (ch === '{' || ch === '[' || ch === '<' || ch === '(') depth++
    else if (ch === '}' || ch === ']' || ch === '>' || ch === ')') depth--
    const isSep = depth === 0 && (ch === ';' || ch === '\n')
    if (isSep) {
      if (cur.trim()) out.push(cur)
      cur = ''
    } else {
      cur += ch
    }
  }
  if (cur.trim()) out.push(cur)
  return out
}
