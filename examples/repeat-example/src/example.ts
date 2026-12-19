import { repeat } from '@useful-libs/repeat'

console.log('╔══════════════════════════════════════╗')
console.log('║   @useful-libs/repeat - schedulers    ║')
console.log('╚══════════════════════════════════════╝\n')

console.log('— maxRuns —')
const started = Date.now()
const runs: Array<string> = []
const handle = repeat(
  run => {
    runs.push(`run ${run} @ ${Date.now() - started}ms`)
  },
  { interval: 30, maxRuns: 3 },
)
await handle.done
console.log('  runs                             =>', JSON.stringify(runs))
console.log('  handle.runs                      =>', handle.runs)

console.log('\n— stop() from inside —')
const stopped: Array<number> = []
const stoppable = repeat(
  run => {
    stopped.push(run)
    if (run === 2) stoppable.stop()
  },
  { interval: 10 },
)
await stoppable.done
console.log('  runs before stop                 =>', JSON.stringify(stopped))

console.log('\n— backoff + onError —')
const attempts: Array<string> = []
const failing = repeat(
  run => {
    attempts.push(`run ${run}`)
    if (run < 3) throw new Error(`failure ${run}`)
  },
  {
    interval: 10,
    backoff: 2,
    maxRuns: 3,
    onError: (error, run) => attempts.push(`error ${run}: ${(error as Error).message}`),
  },
)
await failing.done
console.log('  sequence                         =>', JSON.stringify(attempts))
