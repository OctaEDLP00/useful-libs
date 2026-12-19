import { seedrandom } from '@useful-libs/seedrandom'

console.log('╔══════════════════════════════════════════╗')
console.log('║  @useful-libs/seedrandom - seeded rng    ║')
console.log('╚══════════════════════════════════════════╝\n')

console.log('— same seed twice => same sequence —')
const a = seedrandom('demo')
const b = seedrandom('demo')
const seqA = [a(), a(), a()]
const seqB = [b(), b(), b()]
console.log('  run 1 =>', seqA)
console.log('  run 2 =>', seqB)
console.log('  equal =>', JSON.stringify(seqA) === JSON.stringify(seqB), '\n')

console.log('— a few values from one generator —')
const rand = seedrandom('demo')
for (let i = 0; i < 5; i++) {
  const value = rand()
  console.log(`  #${i + 1} => ${value} (in [0, 1): ${value >= 0 && value < 1})`)
}

console.log('— number seed —')
const num = seedrandom(42)
console.log('  seedrandom(42) =>', [num(), num(), num()])
