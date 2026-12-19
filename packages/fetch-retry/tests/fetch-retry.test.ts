import { describe, it, expect, vi, afterEach } from 'vitest'
import { fetchRetry } from '../index.js'

afterEach(() => {
  vi.unstubAllGlobals()
})

function mockFetch(responses: Array<Response | Error>) {
  const calls: Array<Array<unknown>> = []
  const queue = [...responses]
  vi.stubGlobal(
    'fetch',
    vi.fn((...args: Array<unknown>) => {
      calls.push(args)
      const next = queue.shift()
      if (next instanceof Error) return Promise.reject(next)
      return Promise.resolve(next ?? new Response('ok', { status: 200 }))
    }),
  )
  return calls
}

describe('fetchRetry', () => {
  it('should return first success without retrying', async () => {
    const calls = mockFetch([new Response('ok', { status: 200 })])
    const res = await fetchRetry('https://a.test', undefined, { delay: 10 })
    expect(res.status).toBe(200)
    expect(await res.text()).toBe('ok')
    expect(calls).toHaveLength(1)
  })

  it('should retry network errors then succeed', async () => {
    const calls = mockFetch([new Error('down'), new Response('back', { status: 200 })])
    const res = await fetchRetry('https://a.test', undefined, { delay: 10 })
    expect(res.status).toBe(200)
    expect(calls).toHaveLength(2)
  })

  it('should retry 5xx and 429, but not other statuses', async () => {
    mockFetch([new Response('e', { status: 500 }), new Response('ok', { status: 200 })])
    const res = await fetchRetry('https://a.test', undefined, { delay: 10 })
    expect(res.status).toBe(200)

    mockFetch([new Response('limited', { status: 429 }), new Response('ok')])
    await expect(fetchRetry('https://a.test', undefined, { delay: 10 })).resolves.toBeDefined()

    const calls = mockFetch([new Response('nope', { status: 404 })])
    const notFound = await fetchRetry('https://a.test', undefined, { delay: 10 })
    expect(notFound.status).toBe(404)
    expect(calls).toHaveLength(1)
  })

  it('should return the last response when attempts run out', async () => {
    const calls = mockFetch([
      new Response('e1', { status: 500 }),
      new Response('e2', { status: 503 }),
    ])
    const res = await fetchRetry('https://a.test', undefined, { attempts: 2, delay: 10 })
    expect(res.status).toBe(503)
    expect(await res.text()).toBe('e2')
    expect(calls).toHaveLength(2)
  })

  it('should throw the last network error when attempts run out', async () => {
    mockFetch([new Error('down'), new Error('still down')])
    await expect(
      fetchRetry('https://a.test', undefined, { attempts: 2, delay: 10 }),
    ).rejects.toThrow('still down')
  })

  it('should honor custom retryOn and onRetry', async () => {
    const seen: Array<number> = []
    mockFetch([new Response('teapot', { status: 418 }), new Response('ok')])
    const res = await fetchRetry(
      'https://a.test',
      { method: 'POST' },
      {
        delay: 10,
        retryOn: response => response.status === 418,
        onRetry: (_error, response, attempt) => void seen.push(attempt),
      },
    )
    expect(res.status).toBe(200)
    expect(seen).toEqual([1])
  })
})
