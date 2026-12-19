import {
  compress,
  decompress,
  decodeBase64,
  decodeBase64Url,
  deserializeJson,
  encodeBase64,
  encodeBase64Url,
  pack,
  PayloadTooLargeError,
  serializeJson,
  unpack,
  DEFAULT_PACK_LIMITS,
} from '@useful-libs/codec'

console.log('╔══════════════════════════════════════════════╗')
console.log('║   @useful-libs/codec - pack everything        ║')
console.log('╚══════════════════════════════════════════════╝\n')

const text = new TextEncoder().encode('foobar')

console.log('— Base64 —')
console.log('  encodeBase64("foobar")          =>', encodeBase64(text))
console.log(
  '  decodeBase64("Zm9vYmFy")        =>',
  new TextDecoder().decode(decodeBase64('Zm9vYmFy')),
)
console.log('  encodeBase64Url(0xfb 0xff)      =>', encodeBase64Url(Uint8Array.of(0xfb, 0xff)))
console.log('  decodeBase64Url("-_8")          =>', decodeBase64Url('-_8'))

console.log('\n— JSON ↔ UTF-8 —')
const bytes = serializeJson({ theme: 'dark', tags: ['a', 'b'] })
console.log('  serializeJson(...).byteLength   =>', bytes.byteLength)
console.log('  deserializeJson(...)            =>', deserializeJson(bytes))

console.log('\n— Compression —')
const payload = new TextEncoder().encode('repeat me. '.repeat(500))
const gzipped = await compress(payload, 'gzip')
console.log('  raw                             =>', payload.byteLength, 'bytes')
console.log('  gzip                            =>', gzipped.byteLength, 'bytes')
console.log(
  '  round-trip matches              =>',
  (await decompress(gzipped, 'gzip')).every((byte, i) => byte === payload[i]),
)

console.log('\n— pack / unpack —')
const state = { theme: 'dark', language: 'es', filters: { q: 'libros', page: 2 } }
const encoded = await pack(state)
const jsonSize = serializeJson(state).byteLength
console.log('  JSON bytes                      =>', jsonSize)
console.log('  packed length                   =>', encoded.length)
console.log('  URL-safe (no + / =)             =>', /^[A-Za-z0-9_-]+$/.test(encoded))
console.log('  packed                          =>', encoded)
console.log('  unpacked                        =>', await unpack(encoded))

console.log('\n— Limits —')
console.log('  default pack limits             =>', JSON.stringify(DEFAULT_PACK_LIMITS))
try {
  await pack(state, { maxInputBytes: 4 })
} catch (error) {
  console.log(
    '  maxInputBytes: 4                =>',
    error instanceof PayloadTooLargeError ? error.name : 'unexpected error',
  )
}
