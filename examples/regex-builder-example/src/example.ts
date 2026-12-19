import { regex } from '@useful-libs/regex-builder'

console.log('╔════════════════════════════════════════╗')
console.log('║   @useful-libs/regex-builder            ║')
console.log('╚════════════════════════════════════════╝\n')

console.log('— Username: 3-12 word chars —')
const username = regex().start().word().range(3, 12).end().build()
console.log('  source                           =>', username.source)
for (const value of ['ada', 'ada_lovelace', 'ab', 'ada lovelace']) {
  console.log(`  ${JSON.stringify(value).padEnd(16)} =>`, username.test(value))
}

console.log('\n— Role prefix, non-capturing alternative —')
const role = regex()
  .start()
  .oneOf('admin', 'user', 'guest')
  .literal('-')
  .digits()
  .atLeast(3)
  .end()
  .build()
console.log('  source                           =>', role.source)
for (const value of ['admin-001', 'guest-42', 'root-001']) {
  console.log(`  ${JSON.stringify(value).padEnd(16)} =>`, role.test(value))
}

console.log('\n— Case-insensitive flag —')
const tag = regex().start().literal('v').digits().end().build('i')
console.log('  source                           =>', tag.source)
console.log('  test("V2")                       =>', tag.test('V2'))

console.log('\n— Capturing group with name —')
const date = regex()
  .start()
  .capture(regex().digits().exactly(4), 'year')
  .literal('-')
  .capture(regex().digits().exactly(2), 'month')
  .end()
  .build()
console.log('  source                           =>', date.source)
console.log('  exec("2026-11")?.groups          =>', JSON.stringify(date.exec('2026-11')?.groups))

console.log('\n— Optional & escaped literal —')
const price = regex()
  .start()
  .literal('$')
  .digits()
  .oneOrMore()
  .literal('.')
  .digits()
  .exactly(2)
  .optional()
  .end()
  .build()
console.log('  source                           =>', price.source)
console.log('  test("$19.99")                   =>', price.test('$19.99'))
console.log('  test("$19")                      =>', price.test('$19'))
