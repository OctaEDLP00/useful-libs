import { pLimit } from '@useful-libs/async-pool'

console.log('╔══════════════════════════════════════════╗')
console.log('║   @useful-libs/async-pool - limit 2      ║')
console.log('╚══════════════════════════════════════════╝\n')

const limit = pLimit(2)
console.log('— pLimit(2) over 4 immediate tasks —')
console.log(
  '  before queue: activeCount =>',
  limit.activeCount,
  ', pendingCount =>',
  limit.pendingCount,
)

const pending = [1, 2, 3, 4].map(n =>
  limit(() => {
    console.log(`  task ${n} ran (active=${limit.activeCount})`)
    return n * 10
  }),
)
console.log(
  '  after queue:  activeCount =>',
  limit.activeCount,
  ', pendingCount =>',
  limit.pendingCount,
)

const results = await Promise.all(pending)
console.log('  results     =>', results)
console.log(
  '  after drain: activeCount =>',
  limit.activeCount,
  ', pendingCount =>',
  limit.pendingCount,
)
