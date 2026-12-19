import { describe, expect, it, vi } from 'vitest'
import {
  createPermissionManager,
  createPermissionsApiAdapter,
  PermissionQueryError,
  PermissionUnsupportedError,
} from '../../src/index.js'
import { FakePermissionStatus, stubNavigator, stubPermissions } from '../utils/browser.js'

describe('permissions-api adapter', () => {
  it('should merge descriptor fields into the query', async () => {
    const permissions = stubPermissions(() => new FakePermissionStatus('granted'))
    const manager = createPermissionManager({
      builtins: false,
      adapters: [createPermissionsApiAdapter({ name: 'midi', descriptor: { sysex: true } })],
    })

    await manager.query('midi')

    expect(permissions.query).toHaveBeenCalledWith({ sysex: true, name: 'midi' })
  })

  it('should expose isSupported() from the Permissions API availability', () => {
    stubNavigator({})
    const adapter = createPermissionsApiAdapter({ name: 'geolocation' })
    expect(adapter.isSupported()).toBe(false)

    stubNavigator({ permissions: { query: async () => new FakePermissionStatus() } })
    expect(adapter.isSupported()).toBe(true)
  })

  it('should throw PermissionUnsupportedError when watching an unsupported descriptor', async () => {
    stubNavigator({
      permissions: {
        query: async () => {
          throw new TypeError('unsupported')
        },
      },
    })
    const manager = createPermissionManager()

    const error = await manager
      .watch('geolocation', () => undefined)
      .catch((value: unknown) => value)

    expect(error).toBeInstanceOf(PermissionUnsupportedError)
    expect((error as PermissionUnsupportedError).reason).toBe('descriptor-unsupported')
  })

  it('should throw PermissionQueryError when watching fails unexpectedly', async () => {
    const cause = new Error('boom')
    stubNavigator({
      permissions: {
        query: async () => {
          throw cause
        },
      },
    })
    const manager = createPermissionManager()

    const error = await manager
      .watch('geolocation', () => undefined)
      .catch((value: unknown) => value)

    expect(error).toBeInstanceOf(PermissionQueryError)
    expect((error as PermissionQueryError).cause).toBe(cause)
  })

  it('should watch notifications through the Permissions API', async () => {
    const status = new FakePermissionStatus('prompt')
    stubPermissions(() => status)
    const manager = createPermissionManager()
    const listener = vi.fn()

    const unsubscribe = await manager.watch('notifications', listener)
    status.emit('granted')

    expect(listener).toHaveBeenCalledWith({ state: 'granted', supported: true })
    unsubscribe()
  })
})
