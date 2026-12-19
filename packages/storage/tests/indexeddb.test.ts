import { describe, it, expect, vi, afterEach } from 'vitest'
import { createStorage, indexedDBAdapter } from '../index.js'

// Minimal in-memory fake of the IndexedDB surface the adapter uses.
function fakeIndexedDB() {
  const databases = new Map<string, Map<string, Map<unknown, unknown>>>()

  interface FakeRequest {
    result: unknown
    error: unknown
    onsuccess: (() => void) | null
    onerror: (() => void) | null
    onupgradeneeded: (() => void) | null
  }
  const makeRequest = (): FakeRequest => ({
    result: undefined,
    error: undefined,
    onsuccess: null,
    onerror: null,
    onupgradeneeded: null,
  })
  const fire = (req: FakeRequest, event: 'onsuccess' | 'onerror' | 'onupgradeneeded') => {
    queueMicrotask(() => req[event]?.())
  }

  const fake = {
    open(dbName: string) {
      const req = makeRequest()
      let db = databases.get(dbName)
      const isNew = !db
      if (isNew) {
        db = new Map()
        databases.set(dbName, db)
      }
      const database = {
        objectStoreNames: { contains: (s: string) => (db as Map<string, unknown>).has(s) },
        createObjectStore: (s: string) => void (db as Map<string, unknown>).set(s, new Map()),
        transaction: (storeName: string) => ({
          objectStore: () => {
            const store = (db as Map<string, Map<unknown, unknown>>).get(storeName) as Map<
              unknown,
              unknown
            >
            return {
              get: (key: unknown) => {
                const r = makeRequest()
                r.result = store.get(key)
                fire(r, 'onsuccess')
                return r
              },
              put: (value: unknown, key: unknown) => {
                const r = makeRequest()
                store.set(key, value)
                fire(r, 'onsuccess')
                return r
              },
              delete: (key: unknown) => {
                const r = makeRequest()
                store.delete(key)
                fire(r, 'onsuccess')
                return r
              },
            }
          },
        }),
      }
      req.result = database
      if (isNew) fire(req, 'onupgradeneeded')
      fire(req, 'onsuccess')
      return req
    },
  }
  return fake
}

afterEach(() => {
  vi.unstubAllGlobals()
})

describe('indexedDBAdapter', () => {
  it('should throw when IndexedDB is unavailable', () => {
    vi.stubGlobal('indexedDB', undefined)
    expect(() => indexedDBAdapter()).toThrow('IndexedDB')
  })

  it('should round-trip through the fake backend', async () => {
    vi.stubGlobal('indexedDB', fakeIndexedDB())
    const storage = createStorage({ adapter: indexedDBAdapter({ db: 'app', store: 'kv' }) })
    await storage.set('k', { a: 1 })
    await expect(storage.get('k')).resolves.toEqual({ a: 1 })
    await expect(storage.get('missing')).resolves.toBeUndefined()
    await storage.remove('k')
    await expect(storage.get('k')).resolves.toBeUndefined()
  })

  it('should reuse the open connection', async () => {
    const fake = fakeIndexedDB()
    let opens = 0
    const counting = {
      open: (db: string) => {
        opens++
        return (fake.open as (db: string) => unknown)(db)
      },
    }
    vi.stubGlobal('indexedDB', counting)
    const storage = createStorage({ adapter: indexedDBAdapter() })
    await storage.set('a', 1)
    await storage.set('b', 2)
    await storage.get('a')
    expect(opens).toBe(1)
  })
})
