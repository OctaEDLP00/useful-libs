import { describe, expect, it, vi } from 'vitest'
import {
  createPermissionManager,
  PermissionError,
  PermissionUnsupportedError,
} from '../src/index.js'
import { FakePermissionStatus, stubNavigator, stubPermissions } from './utils/browser.js'

describe('permissions.observe', () => {
  it('should emit an initial snapshot and update it on changes', async () => {
    const geolocation = new FakePermissionStatus('prompt')
    const camera = new FakePermissionStatus('denied')
    stubPermissions(descriptor => (descriptor.name === 'camera' ? camera : geolocation))
    const manager = createPermissionManager()
    const listener = vi.fn()

    const observer = await manager.observe(['geolocation', 'camera'])
    const unsubscribe = observer.subscribe(listener)

    expect(listener).toHaveBeenCalledTimes(1)
    expect(listener).toHaveBeenLastCalledWith({
      geolocation: { state: 'prompt', supported: true },
      camera: { state: 'denied', supported: true },
    })

    geolocation.emit('granted')
    expect(listener).toHaveBeenCalledTimes(2)
    expect(listener.mock.calls.at(-1)?.[0]).toEqual({
      geolocation: { state: 'granted', supported: true },
      camera: { state: 'denied', supported: true },
    })

    unsubscribe()
    observer.close()
  })

  it('should not emit immediately when immediate is false', async () => {
    stubPermissions(() => new FakePermissionStatus('granted'))
    const manager = createPermissionManager()
    const listener = vi.fn()

    const observer = await manager.observe(['geolocation'])
    observer.subscribe(listener, { immediate: false })

    expect(listener).not.toHaveBeenCalled()
    observer.close()
  })

  it('should keep unsupported permissions in the snapshot without watching them', async () => {
    const status = new FakePermissionStatus('granted')
    stubPermissions(descriptor => {
      if (descriptor.name === 'camera') throw new TypeError('unsupported')
      return status
    })
    const manager = createPermissionManager()

    const observer = await manager.observe(['geolocation', 'camera'])

    expect(observer.states.camera).toEqual({
      state: 'unsupported',
      supported: false,
      reason: 'descriptor-unsupported',
    })
    expect(observer.states.geolocation).toEqual({ state: 'granted', supported: true })

    observer.close()
  })

  it('should stop every underlying subscription on close', async () => {
    const status = new FakePermissionStatus('granted')
    stubPermissions(() => status)
    const manager = createPermissionManager()
    const listener = vi.fn()

    const observer = await manager.observe(['geolocation'])
    observer.subscribe(listener)
    expect(status.listeners.size).toBe(1)

    observer.close()
    status.emit('denied')

    expect(status.listeners.size).toBe(0)
    expect(listener).toHaveBeenCalledTimes(1)
  })

  it('should reject subscriptions after close', async () => {
    stubPermissions(() => new FakePermissionStatus('granted'))
    const manager = createPermissionManager()
    const observer = await manager.observe(['geolocation'])

    observer.close()

    expect(() => observer.subscribe(() => undefined)).toThrow(PermissionError)
  })

  it('should clean up when an underlying watch fails', async () => {
    const status = new FakePermissionStatus('granted')
    const cameraStatus = { state: 'granted' }
    stubNavigator({
      permissions: {
        query: async (descriptor: { name: string }) =>
          descriptor.name === 'camera' ? cameraStatus : status,
      },
    })
    const manager = createPermissionManager()

    // `camera` is queryable but its status cannot emit changes.
    const error = await manager.observe(['geolocation', 'camera']).catch((value: unknown) => value)

    expect(error).toBeInstanceOf(PermissionUnsupportedError)
    expect(status.listeners.size).toBe(0)
  })
})
