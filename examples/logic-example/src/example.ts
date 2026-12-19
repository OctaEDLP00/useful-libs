import { evaluate, parse } from '@useful-libs/logic'

console.log('╔════════════════════════════════════════╗')
console.log('║   @useful-libs/logic - boolean engine   ║')
console.log('╚════════════════════════════════════════╝\n')

const vars = { a: true, b: false, c: false }

console.log('— evaluate —')
const expressions = [
  'a AND (b OR NOT c)',
  'a && !b',
  'a XOR c',
  'NOT a OR b',
  'a NAND b',
  'a XNOR a',
]
for (const expression of expressions) {
  console.log(`  ${expression.padEnd(24)} =>`, evaluate(expression, vars))
}

console.log('\n— Truth table (a AND b) —')
for (const [a, b] of [
  [false, false],
  [false, true],
  [true, false],
  [true, true],
]) {
  console.log(
    `  a=${String(a).padEnd(5)} b=${String(b).padEnd(5)} =>`,
    evaluate('a AND b', { a, b }),
  )
}

console.log('\n— parse —')
console.log('  parse("a AND (b OR c)")          =>')
console.log(JSON.stringify(parse('a AND (b OR c)'), null, 2))

console.log('\n— Errors —')
for (const bad of ['a AND', 'a AND d', 'a & b']) {
  try {
    evaluate(bad, vars)
    console.log(`  ${JSON.stringify(bad).padEnd(12)} => no error`)
  } catch (error) {
    console.log(`  ${JSON.stringify(bad).padEnd(12)} =>`, (error as Error).message)
  }
}
