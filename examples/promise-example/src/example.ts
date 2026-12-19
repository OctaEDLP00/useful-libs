import { deferred, timeout, isPromise, TimeoutError } from '@useful-libs/promise'

console.log('╔══════════════════════════════════════════╗')
console.log('║   @useful-libs/promise - async helpers   ║')
console.log('╚══════════════════════════════════════════╝\n')

console.log('— deferred() —')
const d = deferred<string>()
d.resolve('hi')
console.log('  await d.promise =>', await d.promise, '\n')

console.log('— timeout() fast path (20ms) —')
console.log(
  '  await timeout(Promise.resolve(42), 20) =>',
  await timeout(Promise.resolve(42), 20),
  '\n',
)

console.log('— timeout() slow path (20ms) —')
try {
  await timeout(new Promise(() => {}), 20)
  console.log('  unexpectedly resolved')
} catch (error) {
  console.log('  rejected with TimeoutError =>', error instanceof TimeoutError)
  console.log('  message                    =>', (error as Error).message, '\n')
}

console.log('— timeout() custom message —')
try {
  await timeout(new Promise(() => {}), 20, 'too slow')
  console.log('  unexpectedly resolved')
} catch (error) {
  console.log('  message =>', (error as Error).message, '\n')
}

console.log('— isPromise() —')
console.log('  isPromise(Promise.resolve())  =>', isPromise(Promise.resolve()))
console.log('  isPromise({ then: () => {} }) =>', isPromise({ then: () => {} }))
console.log('  isPromise(42)                 =>', isPromise(42))
console.log('  isPromise(null)               =>', isPromise(null))
