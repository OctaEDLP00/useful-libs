import { assert, assertDefined, AssertionError } from '@useful-libs/assert'

console.log('╔══════════════════════════════════════════╗')
console.log('║   @useful-libs/assert - assertions       ║')
console.log('╚══════════════════════════════════════════╝\n')

console.log('— assert —')
assert(true, 'truthy passes')
assert(1, 'non-zero passes')
console.log('  assert(true)      => ok (no throw)')
try {
  assert(false, 'user must exist')
} catch (error) {
  console.log('  assert(false)     =>', (error as Error).name + ':', (error as Error).message)
}
try {
  assert(null)
} catch (error) {
  console.log('  assert(null)      => default message:', (error as Error).message)
}

console.log('\n— assertDefined —')
const maybe: string | undefined = 'octa'
assertDefined(maybe)
console.log('  defined value   =>', maybe)
try {
  assertDefined(undefined, 'NAME is missing!')
} catch (error) {
  console.log('  undefined       =>', (error as Error).name + ':', (error as Error).message)
}
try {
  assertDefined(null)
} catch (error) {
  console.log('  null (default)  =>', (error as Error).message)
}

console.log('\n— AssertionError —')
try {
  assert(0, 'boom')
} catch (error) {
  console.log('  instanceof Error          =>', error instanceof Error)
  console.log('  instanceof AssertionError =>', error instanceof AssertionError)
  console.log('  name                      =>', (error as Error).name)
}
