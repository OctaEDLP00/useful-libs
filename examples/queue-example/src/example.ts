import { createQueue } from '@useful-libs/queue'

console.log('╔══════════════════════════════════════════╗')
console.log('║   @useful-libs/queue - task queue        ║')
console.log('╚══════════════════════════════════════════╝\n')

console.log('— createQueue({ concurrency: 2 }) —')
const q = createQueue({ concurrency: 2 })
console.log('  size =>', q.size, '| running =>', q.running, '\n')

console.log('— add 4 fast tasks —')
const finished: Array<string> = []
const task = (name: string, ms: number) => () =>
  new Promise<string>(resolve => {
    setTimeout(() => {
      finished.push(name)
      resolve(name)
    }, ms)
  })

const p1 = q.add(task('a', 10))
const p2 = q.add(task('b', 10))
const p3 = q.add(task('c', 10))
const p4 = q.add(task('d', 10))
console.log('  after add x4 => size:', q.size, '| running:', q.running)

const results = await Promise.all([p1, p2, p3, p4])
console.log('  results      =>', JSON.stringify(results))
console.log('  finish order =>', JSON.stringify(finished), '\n')

console.log('— onIdle() —')
await q.onIdle()
console.log('  idle resolved => size:', q.size, '| running:', q.running)
