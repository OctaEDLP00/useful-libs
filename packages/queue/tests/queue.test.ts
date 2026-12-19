import { describe, it, expect } from 'vitest'
import { createQueue } from '../index.js'

function gate() {
  let release!: () => void
  const promise = new Promise<void>(resolve => {
    release = resolve
  })
  return { promise, release }
}

const tick = () => new Promise<void>(resolve => setTimeout(resolve, 0))

describe('createQueue', () => {
  it('should run tasks in FIFO order with concurrency 1', async () => {
    const q = createQueue()
    const started: Array<string> = []
    const gates = [gate(), gate(), gate()]
    const names = ['a', 'b', 'c']
    const pending = names.map((name, i) =>
      q.add(async () => {
        started.push(name)
        await gates[i].promise
        return name
      }),
    )
    await tick()
    expect(started).toEqual(['a'])
    expect(q.running).toBe(1)
    expect(q.size).toBe(2)
    gates[0].release()
    await pending[0]
    await tick()
    expect(started).toEqual(['a', 'b'])
    gates[1].release()
    gates[2].release()
    await expect(Promise.all(pending)).resolves.toEqual(['a', 'b', 'c'])
    await q.onIdle()
  })

  it('should respect the concurrency limit', async () => {
    const q = createQueue({ concurrency: 2 })
    const started: Array<string> = []
    const gates = [gate(), gate(), gate(), gate()]
    const names = ['a', 'b', 'c', 'd']
    const pending = names.map((name, i) =>
      q.add(async () => {
        started.push(name)
        await gates[i].promise
        return name
      }),
    )
    expect(started).toEqual(['a', 'b'])
    expect(q.running).toBe(2)
    expect(q.size).toBe(2)
    gates[0].release()
    await tick()
    expect(started).toEqual(['a', 'b', 'c'])
    gates[1].release()
    gates[2].release()
    gates[3].release()
    await expect(Promise.all(pending)).resolves.toEqual(names)
  })

  it('should resolve sync values and sync throws', async () => {
    const q = createQueue()
    await expect(q.add(() => 42)).resolves.toBe(42)
    await expect(
      q.add(() => {
        throw new Error('sync boom')
      }),
    ).rejects.toThrow('sync boom')
  })

  it('should reject with the task error and keep going', async () => {
    const q = createQueue()
    await expect(q.add(() => Promise.reject(new Error('nope')))).rejects.toThrow('nope')
    await expect(q.add(async () => 'next')).resolves.toBe('next')
  })

  it('should reject waiting tasks on clear', async () => {
    const q = createQueue({ concurrency: 1 })
    const g = gate()
    const running = q.add(async () => {
      await g.promise
      return 'ran'
    })
    const waiting1 = q.add(async () => 'w1')
    const waiting2 = q.add(async () => 'w2')
    expect(q.size).toBe(2)
    q.clear()
    await expect(waiting1).rejects.toThrow('Queue cleared')
    await expect(waiting2).rejects.toThrow('Queue cleared')
    g.release()
    await expect(running).resolves.toBe('ran')
    await q.onIdle()
  })

  it('should resolve onIdle when drained or already idle', async () => {
    const q = createQueue()
    await q.onIdle()
    const p = q.add(async () => {
      await tick()
      return 1
    })
    const idle = q.onIdle()
    await expect(p).resolves.toBe(1)
    await expect(idle).resolves.toBeUndefined()
  })
})
