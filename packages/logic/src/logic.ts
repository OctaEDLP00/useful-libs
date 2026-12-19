import type { LogicNode, LogicVars } from './types.js'

type Token =
  | { kind: 'lparen' | 'rparen' | 'and' | 'or' | 'xor' | 'nand' | 'nor' | 'xnor' | 'not' }
  | { kind: 'literal'; value: boolean }
  | { kind: 'name'; name: string }

function tokenize(expression: string): Array<Token> {
  const tokens: Array<Token> = []
  const re = /\s*(\(|\)|&&|\|\||!|\^|[A-Za-z_][A-Za-z0-9_]*)\s*/gy
  let pos = 0
  while (pos < expression.length) {
    if (/^\s+$/.test(expression.slice(pos))) break
    re.lastIndex = pos
    const match = re.exec(expression)
    if (!match || match.index !== pos) {
      throw new Error(`Unexpected token at position ${pos} in "${expression}"`)
    }
    const [, raw] = match
    pos = re.lastIndex
    if (raw === '(') tokens.push({ kind: 'lparen' })
    else if (raw === ')') tokens.push({ kind: 'rparen' })
    else if (raw === '&&' || raw.toUpperCase() === 'AND') tokens.push({ kind: 'and' })
    else if (raw === '||' || raw.toUpperCase() === 'OR') tokens.push({ kind: 'or' })
    else if (raw === '^' || raw.toUpperCase() === 'XOR') tokens.push({ kind: 'xor' })
    else if (raw.toUpperCase() === 'NAND') tokens.push({ kind: 'nand' })
    else if (raw.toUpperCase() === 'NOR') tokens.push({ kind: 'nor' })
    else if (raw.toUpperCase() === 'XNOR') tokens.push({ kind: 'xnor' })
    else if (raw === '!' || raw.toUpperCase() === 'NOT') tokens.push({ kind: 'not' })
    else if (raw.toUpperCase() === 'TRUE') tokens.push({ kind: 'literal', value: true })
    else if (raw.toUpperCase() === 'FALSE') tokens.push({ kind: 'literal', value: false })
    else tokens.push({ kind: 'name', name: raw })
  }
  return tokens
}

/**
 * Parses a boolean expression into an AST.
 *
 * Grammar (precedence `NOT > AND/NAND > XOR/XNOR > OR/NOR`,
 * case-insensitive keywords, `&&`/`||`/`!`/`^` aliases, parentheses):
 *
 * @param expression - Expression like `'a AND (b OR NOT c)'`.
 * @throws {Error} On empty or malformed input.
 * @example
 * ```ts
 * parse('a AND b')
 * // { type: 'and', left: { type: 'variable', name: 'a' }, ... }
 * ```
 */
export function parse(expression: string): LogicNode {
  const tokens = tokenize(expression)
  let pos = 0

  const peek = (): Token | undefined => tokens[pos]
  const fail = (at: number): never => {
    throw new Error(`Unexpected end of expression "${expression}" at position ${at}`)
  }

  function parseOr(): LogicNode {
    let node = parseXor()
    for (;;) {
      const kind = peek()?.kind
      if (kind !== 'or' && kind !== 'nor') break
      pos++
      node = { type: kind, left: node, right: parseXor() }
    }
    return node
  }

  function parseXor(): LogicNode {
    let node = parseAnd()
    for (;;) {
      const kind = peek()?.kind
      if (kind !== 'xor' && kind !== 'xnor') break
      pos++
      node = { type: kind, left: node, right: parseAnd() }
    }
    return node
  }

  function parseAnd(): LogicNode {
    let node = parseNot()
    for (;;) {
      const kind = peek()?.kind
      if (kind !== 'and' && kind !== 'nand') break
      pos++
      node = { type: kind, left: node, right: parseNot() }
    }
    return node
  }

  function parseNot(): LogicNode {
    if (peek()?.kind === 'not') {
      pos++
      return { type: 'not', operand: parseNot() }
    }
    return parsePrimary()
  }

  function parsePrimary(): LogicNode {
    const token = peek() ?? fail(expression.length)
    if (token.kind === 'lparen') {
      pos++
      const node = parseOr()
      if (peek()?.kind !== 'rparen') fail(pos)
      pos++
      return node
    }
    if (token.kind === 'literal') {
      pos++
      return { type: 'literal', value: token.value }
    }
    if (token.kind === 'name') {
      pos++
      return { type: 'variable', name: token.name }
    }
    throw new Error(`Unexpected token at position ${pos} in "${expression}"`)
  }

  if (tokens.length === 0) fail(0)
  const node = parseOr()
  if (pos < tokens.length) {
    throw new Error(`Unexpected trailing input at position ${pos} in "${expression}"`)
  }
  return node
}

function run(node: LogicNode, vars: LogicVars): boolean {
  switch (node.type) {
    case 'literal':
      return node.value
    case 'variable': {
      const value = vars[node.name]
      if (value === undefined) throw new Error(`Unknown variable "${node.name}"`)
      return value
    }
    case 'not':
      return !run(node.operand, vars)
    case 'and':
      return run(node.left, vars) && run(node.right, vars)
    case 'or':
      return run(node.left, vars) || run(node.right, vars)
    case 'xor':
      return run(node.left, vars) !== run(node.right, vars)
    case 'nand':
      return !(run(node.left, vars) && run(node.right, vars))
    case 'nor':
      return !(run(node.left, vars) || run(node.right, vars))
    case 'xnor':
      return run(node.left, vars) === run(node.right, vars)
  }
}

/**
 * Evaluates a boolean expression against variable values.
 *
 * @param expression - Expression like `'a AND (b OR NOT c)'`.
 * @param vars - Variable values (default `{}`).
 * @throws {Error} On unknown variables or malformed input.
 * @example
 * ```ts
 * evaluate('a AND NOT b', { a: true, b: false }) // true
 * ```
 */
export function evaluate(expression: string, vars: LogicVars = {}): boolean {
  return run(parse(expression), vars)
}
