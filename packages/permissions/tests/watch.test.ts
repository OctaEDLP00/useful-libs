import { describe, expect, it, vi } from 'vitest'
import {
  createPermissionManager,
  PermissionUnsupportedError,
  type PermissionAdapter,
} from '../src/index.js'
import { FakePermissionStatus, stubNavigator, stubPermissions } from './utils/browser.js'

function createAdapter(
  overrides: Partial<PermissionAdapter> & { name: string },
): PermissionAdapter {
  return {
    isSupported: () => true,
    query: async () => ({ state: 'prompt', supported: true }),
    ...overrides,
  }
}

describe('permissions.watch', () => {
  it('should emit normalized states on change', async () => {
    const status = new FakePermissionStatus('prompt')
    stubPermissions(() => status)
    const manager = createPermissionManager()
    const listener = vi.fn()

    const unsubscribe = await manager.watch('geolocation', listener)

    expect(listener).not.toHaveBeenCalled()
    status.emit('granted')
    expect(listener).toHaveBeenCalledWith({ state: 'granted', supported: true })
    status.emit('denied')
    expect(listener).toHaveBeenLastCalledWith({ state: 'denied', supported: true })

    unsubscribe()
  })

  it('should remove the change listener when unsubscribed (idempotently)', async () => {
    const status = new FakePermissionStatus('prompt')
    stubPermissions(() => status)
    const manager = createPermissionManager()
    const listener = vi.fn()

    const unsubscribe = await manager.watch('geolocation', listener)
    expect(status.listeners.size).toBe(1)

    unsubscribe()
    unsubscribe()
    expect(status.listeners.size).toBe(0)

    status.emit('granted')
    expect(listener).not.toHaveBeenCalled()
  })

  it('should fall back to the onchange property and restore it', async () => {
    const status: {
      state: string
      onchange: ((event: unknown) => unknown) | null
    } = { state: 'prompt', onchange: null }
    stubNavigator({ permissions: { query: async () => status } })
    const manager = createPermissionManager()
    const listener = vi.fn()

    const unsubscribe = await manager.watch('geolocation', listener)
    expect(typeof status.onchange).toBe('function')

    status.state = 'granted'
    status.onchange?.({ type: 'change' })
    expect(listener).toHaveBeenCalledWith({ state: 'granted', supported: true })

    unsubscribe()
    expect(status.onchange).toBeNull()
  })

  it('should throw PermissionUnsupportedError without the Permissions API', async () => {
    stubNavigator({})
    const manager = createPermissionManager()

    const error = await manager
      .watch('geolocation', () => undefined)
      .catch((value: unknown) => value)

    expect(error).toBeInstanceOf(PermissionUnsupportedError)
    expect((error as PermissionUnsupportedError).reason).toBe('api-unavailable')
  })

  it('should throw PermissionUnsupportedError when the status has no event support', async () => {
    stubNavigator({ permissions: { query: async () => ({ state: 'prompt' }) } })
    const manager = createPermissionManager()

    const error = await manager
      .watch('geolocation', () => undefined)
      .catch((value: unknown) => value)

    expect(error).toBeInstanceOf(PermissionUnsupportedError)
    expect((error as PermissionUnsupportedError).reason).toBe('environment')
  })

  it('should throw for unknown permissions and adapters without watch', async () => {
    const manager = createPermissionManager({
      builtins: false,
      adapters: [createAdapter({ name: 'query-only' })],
    })

    await expect(manager.watch('nope', () => undefined)).rejects.toBeInstanceOf(
      PermissionUnsupportedError,
    )
    await expect(manager.watch('query-only', () => undefined)).rejects.toBeInstanceOf(
      PermissionUnsupportedError,
    )
  })
})
