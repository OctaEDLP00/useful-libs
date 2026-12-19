import { deepMerge } from '@useful-libs/deep-merge'

console.log('╔══════════════════════════════════════════╗')
console.log('║   @useful-libs/deep-merge - objects    ║')
console.log('╚══════════════════════════════════════════╝\n')

const defaults = {
  theme: { colors: { primary: '#1e90ff', bg: '#000' }, dark: false },
  features: { beta: false, analytics: true },
  retries: 0,
  tags: ['core'],
}

const user = {
  theme: { colors: { primary: '#ff4500' } },
  features: { beta: true },
  retries: 3,
  tags: ['user'],
}

const merged = deepMerge(defaults, user) as typeof defaults

console.log('— deepMerge(defaults, user) —')
console.dir(merged, { depth: 5 })

console.log('\n— immutable result (originals untouched) —')
console.log('  defaults.theme.colors.primary =>', defaults.theme.colors.primary)
console.log('  defaults.theme.dark           =>', defaults.theme.dark)
console.log('  merged.theme.dark (inherited) =>', merged.theme.dark)

console.log('\n— multiple sources —')
const a = { x: { y: 1 } }
const b = { x: { z: 2 } }
const c = { w: 3 }
const multi = deepMerge(a, b, c) as { x: { y: number; z: number }; w: number }
console.dir(multi, { depth: 4 })

console.log('\n— arrays concatenate —')
console.log('  tags =>', JSON.stringify(merged.tags))

console.log('\n— merge an array of objects —')
const arr = deepMerge([{ a: { b: 1 } }, { a: { c: 2 } }])
console.dir(arr, { depth: 4 })
