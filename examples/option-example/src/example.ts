import { some, none, fromNullable, map, andThen, unwrapOr } from '@useful-libs/option'

console.log('╔══════════════════════════════════════════╗')
console.log('║   @useful-libs/option - Some/None        ║')
console.log('╚══════════════════════════════════════════╝\n')

console.log('— some / none —')
console.log('  some(42) =>', JSON.stringify(some(42)))
console.log('  none()   =>', JSON.stringify(none()), '\n')

console.log('— fromNullable —')
console.log("  fromNullable('hi')        =>", JSON.stringify(fromNullable('hi')))
console.log('  fromNullable(null)        =>', JSON.stringify(fromNullable<number>(null)))
console.log('  fromNullable(undefined)   =>', JSON.stringify(fromNullable<number>(undefined)), '\n')

console.log('— map —')
console.log('  map(some(2), n => n * 3) =>', JSON.stringify(map(some(2), n => n * 3)))
console.log(
  '  map(None, n => n * 3)    =>',
  JSON.stringify(map(fromNullable<number>(null), n => n * 3)),
  '\n',
)

console.log('— andThen —')
const half = (n: number) => (n % 2 === 0 ? some(n / 2) : none())
console.log('  andThen(some(4), half) =>', JSON.stringify(andThen(some(4), half)))
console.log('  andThen(some(3), half) =>', JSON.stringify(andThen(some(3), half)))
console.log(
  '  andThen(none(), half)  =>',
  JSON.stringify(andThen<number, number>(none(), half)),
  '\n',
)

console.log('— unwrapOr (end of the chain) —')
console.log(
  '  unwrapOr(andThen(fromNullable(8), half), 0)      =>',
  unwrapOr(andThen(fromNullable(8), half), 0),
)
console.log(
  '  unwrapOr(andThen(fromNullable<number>(null), half), 0) =>',
  unwrapOr(andThen(fromNullable<number>(null), half), 0),
)
