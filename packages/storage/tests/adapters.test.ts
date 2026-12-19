import { describe, it, expect, vi, afterEach } from 'vitest'
import { createStorage, localStorageAdapter, sessionStorageAdapter } from '../index.js'

function mockWebStorage(): Map<string, string> {
  const store = new Map<string, string>()
  return store
}

function stubWebStorage(kind: 'localStorage' | 'sessionStorage', store: Map<string, string>) {
  vi.stubGlobal(kind, {
    getItem: (key: string) => (store.has(key) ? (store.get(key) as string) : null),
    setItem: (key: string, value: string) => void store.set(key, value),
    removeItem: (key: string) => void store.delete(key),
  })
}

afterEach(() => {
  vi.unstubAllGlobals()
})

describe('localStorageAdapter', () => {
  it('should throw when localStorage is unavailable', () => {
    vi.stubGlobal('localStorage', undefined)
    expect(() => localStorageAdapter()).toThrow('localStorage')
  })

  it('should round-trip through the stubbed backend', async () => {
    stubWebStorage('localStorage', mockWebStorage())
    const storage = createStorage({ adapter: localStorageAdapter() })
    await storage.set('k', { a: 1 })
    await expect(storage.get('k')).resolves.toEqual({ a: 1 })
    await storage.remove('k')
    await expect(storage.get('k')).resolves.toBeUndefined()
  })
})

describe('sessionStorageAdapter', () => {
  it('should throw when sessionStorage is unavailable', () => {
    vi.stubGlobal('sessionStorage', undefined)
    expect(() => sessionStorageAdapter()).toThrow('sessionStorage')
  })

  it('should round-trip through the stubbed backend', async () => {
    stubWebStorage('sessionStorage', mockWebStorage())
    const storage = createStorage({ adapter: sessionStorageAdapter() })
    await storage.set('k', 'v')
    await expect(storage.get('k')).resolves.toBe('v')
  })

  it('should isolate backends from each other', async () => {
    stubWebStorage('localStorage', mockWebStorage())
    stubWebStorage('sessionStorage', mockWebStorage())
    const a = createStorage({ adapter: localStorageAdapter() })
    const b = createStorage({ adapter: sessionStorageAdapter() })
    await a.set('k', 'a-value')
    await expect(b.get('k')).resolves.toBeUndefined()
  })
})
