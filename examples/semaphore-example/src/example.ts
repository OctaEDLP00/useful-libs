import { Semaphore } from '@useful-libs/semaphore'

console.log('╔══════════════════════════════════════════╗')
console.log('║   @useful-libs/semaphore - concurrency    ║')
console.log('╚══════════════════════════════════════════╝\n')

const sleep = (ms: number) => new Promise(resolve => setTimeout(resolve, ms))

const semaphore = new Semaphore(2)
let active = 0
let maxActive = 0
const completed: Array<string> = []

async function job(name: string, ms: number) {
  return semaphore.runExclusive(async () => {
    active++
    maxActive = Math.max(maxActive, active)
    await sleep(ms)
    active--
    completed.push(name)
    return name
  })
}

console.log('— capacity —')
console.log('  capacity                         =>', semaphore.capacity)
console.log('  available before                 =>', semaphore.available)

console.log('\n— 5 jobs, capacity 2 —')
const results = await Promise.all([
  job('job-1', 30),
  job('job-2', 25),
  job('job-3', 15),
  job('job-4', 10),
  job('job-5', 5),
])
console.log('  results                          =>', JSON.stringify(results))
console.log('  completed                        =>', JSON.stringify(completed))
console.log('  max simultaneous                 =>', maxActive)
console.log('  available after                  =>', semaphore.available)

console.log('\n— Manual acquire / release —')
const release = await semaphore.acquire()
console.log('  release is a function            =>', typeof release === 'function')
release()
release()

console.log('\n— Timeout —')
const first = await semaphore.acquire()
const second = await semaphore.acquire()
try {
  await semaphore.acquire(20)
} catch (error) {
  console.log('  acquire(20) while full           =>', (error as Error).message)
} finally {
  first()
  second()
}
console.log('  available after release          =>', semaphore.available)
