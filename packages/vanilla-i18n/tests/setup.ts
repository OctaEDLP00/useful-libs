import { vi } from 'vitest'

const _store: Record<string, string> = {}

vi.stubGlobal('localStorage', {
  getItem: (key: string) => _store[key] ?? null,
  setItem: (key: string, value: string) => {
    _store[key] = String(value)
  },
  clear: () => {
    Object.keys(_store).forEach(k => delete _store[k])
  },
  removeItem: (key: string) => {
    delete _store[key]
  },
  get length() {
    return Object.keys(_store).length
  },
  key: () => null,
})
