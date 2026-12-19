import { ok, err, andThen, fromThrowable, unwrapOr, isOk, isErr } from '@useful-libs/result'

console.log('╔══════════════════════════════════════════╗')
console.log('║   @useful-libs/result - Ok/Err           ║')
console.log('╚══════════════════════════════════════════╝\n')

console.log('— ok / err —')
console.log('  ok(42)      =>', JSON.stringify(ok(42)))
console.log("  err('boom') =>", JSON.stringify(err('boom')), '\n')

console.log('— andThen —')
const half = (n: number) => (n % 2 === 0 ? ok(n / 2) : err('odd'))
console.log('  andThen(ok(4), half)       =>', JSON.stringify(andThen(ok(4), half)))
console.log('  andThen(ok(3), half)       =>', JSON.stringify(andThen(ok(3), half)))
console.log("  andThen(err('boom'), half) =>", JSON.stringify(andThen(err('boom'), half)), '\n')

console.log('— fromThrowable —')
const good = fromThrowable(() => JSON.parse('{"a":1}'))
const bad = fromThrowable(() => JSON.parse('nope'))
console.log('  fromThrowable(parse ok)   =>', JSON.stringify(good))
console.log('  isOk(good)                =>', isOk(good))
console.log('  isErr(bad)                =>', isErr(bad))
if (isErr(bad)) {
  console.log('  bad error is SyntaxError  =>', bad.error instanceof SyntaxError)
}
console.log('  unwrapOr(bad, { a: 0 })    =>', JSON.stringify(unwrapOr(bad, { a: 0 })))
