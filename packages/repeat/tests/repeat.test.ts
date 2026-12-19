import { describe, it, expect } from 'vitest'
import { repeat } from '../index.js'

const tick = (ms: number) => new Promise<void>(resolve => setTimeout(resolve, ms))

describe('repeat', () => {
  it('should run immediately then on interval up to maxRuns', async () => {
    const runs: Array<number> = []
    const handle = repeat(
      run => {
        runs.push(run)
      },
      { interval: 20, maxRuns: 3 },
    )
    await handle.done
    expect(runs).toEqual([1, 2, 3])
    expect(handle.runs).toBe(3)
  })

  it('should stop early and resolve done', async () => {
    let count = 0
    const handle = repeat(
      () => {
        count++
        if (count === 1) handle.stop()
      },
      { interval: 20 },
    )
    await handle.done
    await tick(60)
    expect(count).toBe(1)
    expect(handle.runs).toBe(1)
  })

  it('should back off on consecutive failures', async () => {
    const errors: Array<unknown> = []
    const start = Date.now()
    const handle = repeat(
      () => {
        throw new Error('bad')
      },
      { interval: 20, backoff: 2, maxRuns: 3, onError: e => void errors.push(e) },
    )
    await handle.done
    // waits: 20 + 40 = 60ms nominal
    expect(errors).toHaveLength(3)
    expect(Date.now() - start).toBeGreaterThanOrEqual(45)
  })

  it('should reset backoff after a success', async () => {
    const calls: Array<string> = []
    const start = Date.now()
    const handle = repeat(
      run => {
        calls.push(`run${run}`)
        if (run === 1 || run === 3) throw new Error('bad')
      },
      { interval: 20, backoff: 10, maxRuns: 4, onError: () => {} },
    )
    await handle.done
    // waits: 20 (after run1) + 20 (after run3, reset by run2) = 40ms nominal
    // without reset the second wait alone would be 200ms
    expect(calls).toEqual(['run1', 'run2', 'run3', 'run4'])
    const elapsed = Date.now() - start
    expect(elapsed).toBeGreaterThanOrEqual(25)
    expect(elapsed).toBeLessThan(150)
  })

  it('should report errors without stopping', async () => {
    const seen: Array<[unknown, number]> = []
    const handle = repeat(() => Promise.reject(new Error('async bad')), {
      interval: 10,
      maxRuns: 2,
      onError: (e, run) => void seen.push([e, run]),
    })
    await handle.done
    expect(seen.map(([, run]) => run)).toEqual([1, 2])
    expect(String(seen[0][0])).toContain('async bad')
  })
})
