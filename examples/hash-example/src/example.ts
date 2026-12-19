import { hash, sha256 } from '@useful-libs/hash'

console.log('╔══════════════════════════════════════════╗')
console.log('║   @useful-libs/hash - hashing helpers    ║')
console.log('╚══════════════════════════════════════════╝\n')

const text = 'hello useful-libs'

console.log('— hash (default SHA-256) —')
console.log('  input  =>', text)
console.log('  digest =>', await hash(text), '\n')

console.log('— sha256 shortcut —')
console.log('  digest =>', await sha256(text))
console.log('  match  =>', (await hash(text)) === (await sha256(text)), '\n')

console.log('— other algorithms + bytes —')
console.log('  SHA-1  =>', await hash(text, 'SHA-1'))
console.log('  bytes  =>', await sha256(new Uint8Array([104, 105])), '(Uint8Array "hi")')
