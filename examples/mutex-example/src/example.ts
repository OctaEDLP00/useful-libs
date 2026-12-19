import { Mutex } from '@useful-libs/mutex'

console.log('╔══════════════════════════════════════╗')
console.log('║   @useful-libs/mutex - mutual exclusion ║')
console.log('╚══════════════════════════════════════╝\n')

const sleep = (ms: number) => new Promise(resolve => setTimeout(resolve, ms))

const mutex = new Mutex()
const events: Array<string> = []

async function criticalSection(name: string, ms: number) {
  return mutex.runExclusive(async () => {
    events.push(`${name}:start`)
    await sleep(ms)
    events.push(`${name}:end`)
    return name
  })
}

console.log('— Serialized access —')
console.log('  isLocked before                  =>', mutex.isLocked)
const results = await Promise.all([
  criticalSection('task-1', 30),
  criticalSection('task-2', 10),
  criticalSection('task-3', 5),
])
console.log('  results                          =>', JSON.stringify(results))
console.log('  order                            =>', events.join(' → '))
console.log('  isLocked after                   =>', mutex.isLocked)

console.log('\n— Manual acquire / release —')
const release = await mutex.acquire()
console.log('  acquired, isLocked               =>', mutex.isLocked)
release()
release() // idempotent
console.log('  released twice, isLocked         =>', mutex.isLocked)

console.log('\n— Timeout —')
const held = await mutex.acquire()
try {
  await mutex.acquire(20)
} catch (error) {
  console.log('  acquire(20) while held           =>', (error as Error).message)
} finally {
  held()
}

console.log('\n— Error handling —')
try {
  await mutex.runExclusive(() => {
    throw new Error('boom inside critical section')
  })
} catch (error) {
  console.log('  rethrown error                   =>', (error as Error).message)
}
console.log('  lock released after error        =>', mutex.isLocked === false)
