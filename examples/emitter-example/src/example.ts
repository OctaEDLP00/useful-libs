import { createEmitter } from '@useful-libs/emitter'

console.log('╔══════════════════════════════════════════╗')
console.log('║   @useful-libs/emitter - typed events    ║')
console.log('╚══════════════════════════════════════════╝\n')

type Events = {
  data: [value: string]
  count: [n: number]
}

const emitter = createEmitter<Events>()

console.log('— on / emit —')
const offData = emitter.on('data', value => console.log('  data  =>', value))
emitter.emit('data', 'hello')
emitter.emit('count', 1) // no listener yet (no-op)
console.log()

console.log('— off via returned handle —')
offData()
emitter.emit('data', 'nobody hears this (no-op)')
console.log('  (emitted with no listeners: no-op)\n')

console.log('— off(handler) removes one listener —')
const countA = (n: number): void => console.log('  a =>', n)
const countB = (n: number): void => console.log('  b =>', n)
emitter.on('count', countA)
emitter.on('count', countB)
emitter.off('count', countA)
emitter.emit('count', 42)
console.log()

console.log('— once fires a single time —')
emitter.once('data', value => console.log('  once  =>', value))
emitter.emit('data', 'first')
emitter.emit('data', 'second (skipped)')
console.log()

console.log('— clear(event) drops remaining handlers —')
emitter.on('count', n => console.log('  leftover =>', n))
emitter.clear('count')
emitter.emit('count', 99)
console.log('  (cleared: no output above)')
