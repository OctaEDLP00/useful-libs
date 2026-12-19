import { truncate } from '@useful-libs/truncate'

console.log('╔══════════════════════════════════════════╗')
console.log('║   @useful-libs/truncate - ellipsis       ║')
console.log('╚══════════════════════════════════════════╝\n')

console.log('— basic —')
console.log("  truncate('Hello world', 8)  =>", truncate('Hello world', 8))
console.log("  truncate('Hi', 10)          =>", truncate('Hi', 10))
console.log(
  "  omission '...'              =>",
  truncate('Hello world', 8, { omission: '...' }),
  '\n',
)

console.log('— wordBoundary —')
console.log('  wordBoundary: true  =>', truncate('Hello world', 8, { wordBoundary: true }))
console.log('  no space to cut at  =>', truncate('HelloWorld', 8, { wordBoundary: true }), '\n')

console.log('— emoji (code-point safe) —')
console.log("  truncate('😀😀😀😀', 3) =>", truncate('😀😀😀😀', 3))
