import { isFalsy } from '@useful-libs/falsify'

console.log('╔══════════════════════════════════════════╗')
console.log('║   @useful-libs/falsify - truthy/falsy  ║')
console.log('╚══════════════════════════════════════════╝\n')

const cases: Array<[string, unknown]> = [
  ['undefined', undefined],
  ['null', null],
  ['false', false],
  ['true', true],
  ['0', 0],
  ['1', 1],
  ['NaN', NaN],
  ['-1', -1],
  ['0n', 0n],
  ["''", ''],
  ["'hello'", 'hello'],
  ["'0'", '0'],
  ['[]', []],
  ['[1]', [1]],
  ['{}', {}],
  ['{ a: 1 }', { a: 1 }],
  ['() => {}', () => {}],
  ["Symbol('x')", Symbol('x')],
  ['new Date()', new Date()],
  ['new Map()', new Map()],
]

let width = 0
for (const [label] of cases) width = Math.max(width, label.length)

for (const [label, value] of cases) {
  const result = isFalsy(value as never)
  const mark = result === 'Falsy' ? 'Falsy  (falsy)' : 'Truthy (truthy)'
  console.log(`  ${label.padEnd(width)} => ${mark}`)
}

console.log('\n— nested/recursive checks —')
console.log('  isFalsy([0, "", null])  =>', isFalsy([0, '', null]))
console.log('  isFalsy([0, "x", null]) =>', isFalsy([0, 'x', null]))
console.log('  isFalsy({ a: 0, b: "" }) =>', isFalsy({ a: 0, b: '' }))
console.log('  isFalsy({ a: 0, b: 1 })  =>', isFalsy({ a: 0, b: 1 }))
