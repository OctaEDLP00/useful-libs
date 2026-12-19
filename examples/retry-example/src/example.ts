import { retry } from '@useful-libs/retry'

console.log('╔══════════════════════════════════════════╗')
console.log('║   @useful-libs/retry - retry w/ backoff  ║')
console.log('╚══════════════════════════════════════════╝\n')

console.log('— flaky fn succeeding on 2nd try —')
let calls = 0
const result = await retry(
  (attempt: number) => {
    calls++
    console.log(`  attempt ${attempt}...`)
    if (attempt < 2) throw new Error('boom (transient)')
    return `ok-after-${calls}-calls`
  },
  {
    attempts: 3,
    delay: 10,
    onRetry: (error, attempt) =>
      console.log(`  onRetry: attempt ${attempt} failed:`, (error as Error).message),
  },
)
console.log('  result =>', result, '\n')

console.log('— giving up after attempts run out —')
try {
  await retry(
    () => {
      throw new Error('always fails')
    },
    { attempts: 3, delay: 10, backoff: 1 },
  )
} catch (error) {
  console.log('  threw  =>', (error as Error).message)
}
