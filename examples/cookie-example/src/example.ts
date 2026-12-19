import { parse, serialize } from '@useful-libs/cookie'

console.log('╔══════════════════════════════════════════╗')
console.log('║   @useful-libs/cookie - parse/serialize  ║')
console.log('╚══════════════════════════════════════════╝\n')

console.log('— parse —')
const header = 'a=1; b=2'
console.log('  header =>', JSON.stringify(header))
console.log('  parsed =>')
console.dir(parse(header), { depth: Infinity })
const tricky = 'x=%20%3B; Secure; a=1; a=2'
console.log('  header =>', JSON.stringify(tricky))
console.log('  parsed (decodes, skips flag, first duplicate wins) =>')
console.dir(parse(tricky), { depth: Infinity })

console.log('\n— serialize —')
console.log("  serialize('id', '7', { maxAge: 3600, path: '/' }) =>")
console.log('   ', serialize('id', '7', { maxAge: 3600, path: '/' }))
console.log('  with domain/secure/httpOnly/sameSite =>')
console.log(
  '   ',
  serialize('id', '7', {
    maxAge: 3600,
    path: '/',
    domain: 'example.com',
    secure: true,
    httpOnly: true,
    sameSite: 'Lax',
  }),
)
console.log('  SameSite=None forces Secure =>')
console.log('   ', serialize('a', '1', { sameSite: 'None' }))
console.log('  value is percent-encoded =>')
console.log('   ', serialize('x', 'a b'))
