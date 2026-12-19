import { pipe, compose, flow } from '@useful-libs/compose'

console.log('╔══════════════════════════════════════════╗')
console.log('║   @useful-libs/compose - pipe/compose    ║')
console.log('╚══════════════════════════════════════════╝\n')

const add1 = (n: number): number => n + 1
const triple = (n: number): number => n * 3
const label = (n: number): string => `n=${n}`

console.log('— pipe (data-first, left to right) —')
console.log('  pipe(2, add1, triple)          =>', pipe(2, add1, triple))
console.log('  pipe(2)                        =>', pipe(2))
console.log('  pipe(2, add1, triple, label)   =>', pipe(2, add1, triple, label))

console.log('\n— compose (right to left) —')
const composed = compose(triple, add1)
console.log('  compose(triple, add1)(2)       =>', composed(2))
console.log('  compose(add1)(2)               =>', compose(add1)(2))

console.log('\n— flow (left to right) —')
const piped = flow(add1, triple)
console.log('  flow(add1, triple)(2)          =>', piped(2))
const reusable = flow(add1, triple, label)
console.log('  flow(add1, triple, label)(2)   =>', reusable(2))
console.log('  flow(add1, triple, label)(0)   =>', reusable(0))
