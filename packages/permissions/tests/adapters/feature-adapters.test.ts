import { describe, expect, it, vi } from 'vitest'
import {
  createCameraAdapter,
  createClipboardReadAdapter,
  createClipboardWriteAdapter,
  createGeolocationAdapter,
  createMidiAdapter,
  createMicrophoneAdapter,
  createNotificationsAdapter,
  createPermissionManager,
  createPersistentStorageAdapter,
  createPushAdapter,
  createWakeLockAdapter,
  PermissionRequestError,
  type ClipboardWriteOptions,
  type NotificationConstructorLike,
  type PermissionAdapter,
} from '../../src/index.js'
import { domError, stubNavigator } from '../utils/browser.js'

function createManager(adapter: PermissionAdapter) {
  return createPermissionManager({ builtins: false, adapters: [adapter] })
}

describe('notifications adapter', () => {
  it('should normalize Notification.permission', async () => {
    const manager = createManager(createNotificationsAdapter())

    vi.stubGlobal('Notification', { permission: 'granted', requestPermission: vi.fn() })
    await expect(manager.query('notifications')).resolves.toEqual({
      state: 'granted',
      supported: true,
    })

    vi.stubGlobal('Notification', { permission: 'denied', requestPermission: vi.fn() })
    await expect(manager.query('notifications')).resolves.toEqual({
      state: 'denied',
      supported: true,
    })

    vi.stubGlobal('Notification', { permission: 'default', requestPermission: vi.fn() })
    await expect(manager.query('notifications')).resolves.toEqual({
      state: 'prompt',
      supported: true,
    })
  })

  it('should request permission through Notification.requestPermission()', async () => {
    const manager = createManager(createNotificationsAdapter())
    const requestPermission = vi.fn(async () => 'granted')
    vi.stubGlobal('Notification', { permission: 'default', requestPermission })

    await expect(manager.request('notifications')).resolves.toEqual({
      state: 'granted',
      supported: true,
      value: 'granted',
    })
    expect(requestPermission).toHaveBeenCalledTimes(1)
  })

  it('should support the legacy callback API', async () => {
    const manager = createManager(createNotificationsAdapter())
    const notification: NotificationConstructorLike = {
      permission: 'default',
      requestPermission: callback => {
        callback?.('denied')
      },
    }
    vi.stubGlobal('Notification', notification)

    await expect(manager.request('notifications')).resolves.toEqual({
      state: 'denied',
      supported: true,
    })
  })

  it('should map a still-default permission to prompt', async () => {
    const manager = createManager(createNotificationsAdapter())
    vi.stubGlobal('Notification', {
      permission: 'default',
      requestPermission: vi.fn(async () => 'default'),
    })

    await expect(manager.request('notifications')).resolves.toEqual({
      state: 'prompt',
      supported: true,
    })
  })

  it('should preserve request failures as the cause', async () => {
    const manager = createManager(createNotificationsAdapter())
    const cause = new Error('boom')
    vi.stubGlobal('Notification', {
      permission: 'default',
      requestPermission: () => {
        throw cause
      },
    })

    const error = await manager.request('notifications').catch((value: unknown) => value)

    expect(error).toBeInstanceOf(PermissionRequestError)
    expect((error as PermissionRequestError).cause).toBe(cause)
  })

  it('should report unsupported without the Notification API', async () => {
    const manager = createManager(createNotificationsAdapter())
    vi.stubGlobal('Notification', undefined)

    await expect(manager.query('notifications')).resolves.toEqual({
      state: 'unsupported',
      supported: false,
      reason: 'api-unavailable',
    })
    await expect(manager.request('notifications')).resolves.toEqual({
      state: 'unsupported',
      supported: false,
      reason: 'api-unavailable',
    })
  })
})

describe('geolocation adapter', () => {
  const position = { coords: { latitude: 1 }, timestamp: 1 } as unknown as GeolocationPosition

  it('should resolve with the position and forward options', async () => {
    const getCurrentPosition = vi.fn(
      (
        success: (value: GeolocationPosition) => void,
        failure: (error: GeolocationPositionError) => void,
        options?: PositionOptions,
      ) => {
        void failure
        void options
        success(position)
      },
    )
    stubNavigator({ geolocation: { getCurrentPosition } })
    const manager = createManager(createGeolocationAdapter())

    const result = await manager.request('geolocation', { timeout: 100 })

    expect(result).toEqual({ state: 'granted', supported: true, value: position })
    expect(getCurrentPosition.mock.calls[0][2]).toEqual({ timeout: 100 })
  })

  it('should resolve permission denial as denied', async () => {
    stubNavigator({
      geolocation: {
        getCurrentPosition: (
          _success: (value: GeolocationPosition) => void,
          failure: (error: GeolocationPositionError) => void,
        ) => failure({ code: 1, message: 'denied' } as GeolocationPositionError),
      },
    })
    const manager = createManager(createGeolocationAdapter())

    await expect(manager.request('geolocation')).resolves.toEqual({
      state: 'denied',
      supported: true,
    })
  })

  it('should reject non-permission failures with the cause', async () => {
    stubNavigator({
      geolocation: {
        getCurrentPosition: (
          _success: (value: GeolocationPosition) => void,
          failure: (error: GeolocationPositionError) => void,
        ) => failure({ code: 2, message: 'unavailable' } as GeolocationPositionError),
      },
    })
    const manager = createManager(createGeolocationAdapter())

    const error = await manager.request('geolocation').catch((value: unknown) => value)

    expect(error).toBeInstanceOf(PermissionRequestError)
    expect((error as PermissionRequestError).cause).toMatchObject({ code: 2 })
  })

  it('should report unsupported without the Geolocation API', async () => {
    stubNavigator({})
    const manager = createManager(createGeolocationAdapter())

    await expect(manager.request('geolocation')).resolves.toEqual({
      state: 'unsupported',
      supported: false,
      reason: 'api-unavailable',
    })
  })
})

describe('media adapters', () => {
  const stream = { id: 'stream' } as unknown as MediaStream

  it('should request video for camera by default', async () => {
    const getUserMedia = vi.fn(async () => stream)
    stubNavigator({ mediaDevices: { getUserMedia } })
    const manager = createManager(createCameraAdapter())

    await expect(manager.request('camera')).resolves.toEqual({
      state: 'granted',
      supported: true,
      value: stream,
    })
    expect(getUserMedia).toHaveBeenCalledWith({ video: true })
  })

  it('should request audio for microphone and merge constraints', async () => {
    const getUserMedia = vi.fn(async () => stream)
    stubNavigator({ mediaDevices: { getUserMedia } })
    const manager = createManager(createMicrophoneAdapter())

    await manager.request('microphone', { constraints: { audio: { echoCancellation: true } } })

    expect(getUserMedia).toHaveBeenCalledWith({ audio: { echoCancellation: true } })
  })

  it('should resolve permission denial as denied', async () => {
    stubNavigator({
      mediaDevices: {
        getUserMedia: vi.fn(async () => {
          throw domError('NotAllowedError')
        }),
      },
    })
    const manager = createManager(createCameraAdapter())

    await expect(manager.request('camera')).resolves.toEqual({
      state: 'denied',
      supported: true,
    })
  })

  it('should reject other failures with the cause', async () => {
    const cause = domError('NotFoundError', 'no camera')
    stubNavigator({
      mediaDevices: {
        getUserMedia: vi.fn(async () => {
          throw cause
        }),
      },
    })
    const manager = createManager(createCameraAdapter())

    const error = await manager.request('camera').catch((value: unknown) => value)

    expect(error).toBeInstanceOf(PermissionRequestError)
    expect((error as PermissionRequestError).cause).toBe(cause)
  })

  it('should report unsupported without getUserMedia', async () => {
    stubNavigator({})
    const manager = createManager(createCameraAdapter())

    await expect(manager.request('camera')).resolves.toEqual({
      state: 'unsupported',
      supported: false,
      reason: 'api-unavailable',
    })
  })
})

describe('clipboard adapters', () => {
  const items = [{ types: ['text/plain'] }] as unknown as ClipboardItems

  it('should read clipboard items', async () => {
    const read = vi.fn(async () => items)
    stubNavigator({ clipboard: { read } })
    const manager = createManager(createClipboardReadAdapter())

    await expect(manager.request('clipboard-read')).resolves.toEqual({
      state: 'granted',
      supported: true,
      value: items,
    })
  })

  it('should write the provided text', async () => {
    const writeText = vi.fn(async () => undefined)
    stubNavigator({ clipboard: { writeText } })
    const manager = createManager(createClipboardWriteAdapter())

    await expect(manager.request('clipboard-write', { text: 'hello' })).resolves.toEqual({
      state: 'granted',
      supported: true,
      value: undefined,
    })
    expect(writeText).toHaveBeenCalledWith('hello')
  })

  it('should require an explicit write payload', async () => {
    stubNavigator({ clipboard: { writeText: vi.fn() } })
    const adapter = createClipboardWriteAdapter()

    await expect(
      adapter.request?.(undefined as unknown as ClipboardWriteOptions),
    ).rejects.toBeInstanceOf(PermissionRequestError)
  })

  it('should resolve clipboard denial as denied', async () => {
    stubNavigator({
      clipboard: {
        read: vi.fn(async () => {
          throw domError('NotAllowedError')
        }),
      },
    })
    const manager = createManager(createClipboardReadAdapter())

    await expect(manager.request('clipboard-read')).resolves.toEqual({
      state: 'denied',
      supported: true,
    })
  })

  it('should report unsupported without the Clipboard API', async () => {
    stubNavigator({})
    const manager = createManager(createClipboardReadAdapter())

    await expect(manager.request('clipboard-read')).resolves.toEqual({
      state: 'unsupported',
      supported: false,
      reason: 'api-unavailable',
    })
  })
})

describe('midi adapter', () => {
  const access = { inputs: new Map() } as unknown as MIDIAccess

  it('should forward sysex and resolve with MIDIAccess', async () => {
    const requestMIDIAccess = vi.fn(async () => access)
    stubNavigator({ requestMIDIAccess })
    const manager = createManager(createMidiAdapter())

    await expect(manager.request('midi', { sysex: true })).resolves.toEqual({
      state: 'granted',
      supported: true,
      value: access,
    })
    expect(requestMIDIAccess).toHaveBeenCalledWith({ sysex: true })
  })

  it('should resolve denial as denied', async () => {
    stubNavigator({
      requestMIDIAccess: vi.fn(async () => {
        throw domError('SecurityError')
      }),
    })
    const manager = createManager(createMidiAdapter())

    await expect(manager.request('midi')).resolves.toEqual({
      state: 'denied',
      supported: true,
    })
  })

  it('should report unsupported without Web MIDI', async () => {
    stubNavigator({})
    const manager = createManager(createMidiAdapter())

    await expect(manager.request('midi')).resolves.toEqual({
      state: 'unsupported',
      supported: false,
      reason: 'api-unavailable',
    })
  })
})

describe('push adapter', () => {
  const subscription = { endpoint: 'https://push.example/1' } as unknown as PushSubscription

  it('should subscribe through the resolved service worker registration', async () => {
    const subscribe = vi.fn(async () => subscription)
    const registration = {
      pushManager: { subscribe },
    } as unknown as ServiceWorkerRegistration
    const getRegistration = vi.fn(async () => registration)
    stubNavigator({ serviceWorker: { getRegistration } })
    const manager = createManager(createPushAdapter())

    await expect(manager.request('push')).resolves.toEqual({
      state: 'granted',
      supported: true,
      value: subscription,
    })
    expect(getRegistration).toHaveBeenCalledTimes(1)
    expect(subscribe).toHaveBeenCalledWith({ userVisibleOnly: true })
  })

  it('should use an explicitly provided registration', async () => {
    const subscribe = vi.fn(async () => subscription)
    const registration = {
      pushManager: { subscribe },
    } as unknown as ServiceWorkerRegistration
    const getRegistration = vi.fn()
    stubNavigator({ serviceWorker: { getRegistration } })
    const manager = createManager(createPushAdapter())

    await manager.request('push', {
      registration,
      applicationServerKey: 'key',
      userVisibleOnly: false,
    })

    expect(getRegistration).not.toHaveBeenCalled()
    expect(subscribe).toHaveBeenCalledWith({
      userVisibleOnly: false,
      applicationServerKey: 'key',
    })
  })

  it('should throw when no registration exists', async () => {
    stubNavigator({ serviceWorker: { getRegistration: vi.fn(async () => undefined) } })
    const manager = createManager(createPushAdapter())

    await expect(manager.request('push')).rejects.toBeInstanceOf(PermissionRequestError)
  })

  it('should resolve denial as denied', async () => {
    const registration = {
      pushManager: {
        subscribe: vi.fn(async () => {
          throw domError('NotAllowedError')
        }),
      },
    } as unknown as ServiceWorkerRegistration
    stubNavigator({ serviceWorker: { getRegistration: vi.fn(async () => registration) } })
    const manager = createManager(createPushAdapter())

    await expect(manager.request('push')).resolves.toEqual({
      state: 'denied',
      supported: true,
    })
  })

  it('should report unsupported without a service worker', async () => {
    stubNavigator({})
    const manager = createManager(createPushAdapter())

    await expect(manager.request('push')).resolves.toEqual({
      state: 'unsupported',
      supported: false,
      reason: 'api-unavailable',
    })
  })
})

describe('storage adapter', () => {
  it('should resolve granted when storage becomes persistent', async () => {
    const persist = vi.fn(async () => true)
    stubNavigator({ storage: { persist } })
    const manager = createManager(createPersistentStorageAdapter())

    await expect(manager.request('persistent-storage')).resolves.toEqual({
      state: 'granted',
      supported: true,
      value: true,
    })
  })

  it('should resolve denied when persistence is refused', async () => {
    stubNavigator({ storage: { persist: vi.fn(async () => false) } })
    const manager = createManager(createPersistentStorageAdapter())

    await expect(manager.request('persistent-storage')).resolves.toEqual({
      state: 'denied',
      supported: true,
    })
  })

  it('should preserve persist() failures as the cause', async () => {
    const cause = new Error('quota')
    stubNavigator({
      storage: {
        persist: vi.fn(async () => {
          throw cause
        }),
      },
    })
    const manager = createManager(createPersistentStorageAdapter())

    const error = await manager.request('persistent-storage').catch((value: unknown) => value)

    expect(error).toBeInstanceOf(PermissionRequestError)
    expect((error as PermissionRequestError).cause).toBe(cause)
  })

  it('should report unsupported without the Storage API', async () => {
    stubNavigator({})
    const manager = createManager(createPersistentStorageAdapter())

    await expect(manager.request('persistent-storage')).resolves.toEqual({
      state: 'unsupported',
      supported: false,
      reason: 'api-unavailable',
    })
  })
})

describe('wake lock adapter', () => {
  const sentinel = { released: false } as unknown as WakeLockSentinel

  it('should acquire a screen wake lock', async () => {
    const request = vi.fn(async () => sentinel)
    stubNavigator({ wakeLock: { request } })
    const manager = createManager(createWakeLockAdapter())

    await expect(manager.request('screen-wake-lock')).resolves.toEqual({
      state: 'granted',
      supported: true,
      value: sentinel,
    })
    expect(request).toHaveBeenCalledWith('screen')
  })

  it('should resolve denial as denied', async () => {
    stubNavigator({
      wakeLock: {
        request: vi.fn(async () => {
          throw domError('NotAllowedError')
        }),
      },
    })
    const manager = createManager(createWakeLockAdapter())

    await expect(manager.request('screen-wake-lock')).resolves.toEqual({
      state: 'denied',
      supported: true,
    })
  })

  it('should report unsupported without the Wake Lock API', async () => {
    stubNavigator({})
    const manager = createManager(createWakeLockAdapter())

    await expect(manager.request('screen-wake-lock')).resolves.toEqual({
      state: 'unsupported',
      supported: false,
      reason: 'api-unavailable',
    })
  })
})
