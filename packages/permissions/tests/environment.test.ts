import { describe, expect, it, vi } from 'vitest'
import {
  createBuiltinAdapters,
  createPermissionManager,
  detectSecureContext,
  hasBrowserGlobals,
  hasDocument,
} from '../src/index.js'

describe('environment safety', () => {
  it('should build every built-in adapter without touching browser globals', () => {
    expect(() => createBuiltinAdapters()).not.toThrow()
    expect(createBuiltinAdapters()).toHaveLength(19)
  })

  it('should register the full built-in catalog', () => {
    const names = createPermissionManager().names()

    expect(names).toEqual(
      expect.arrayContaining([
        'geolocation',
        'camera',
        'microphone',
        'notifications',
        'clipboard-read',
        'clipboard-write',
        'midi',
        'push',
        'persistent-storage',
        'screen-wake-lock',
        'local-fonts',
        'bluetooth',
        'accelerometer',
        'gyroscope',
        'magnetometer',
        'ambient-light-sensor',
        'window-management',
        'storage-access',
        'background-sync',
      ]),
    )
  })

  it('should query safely without a navigator', async () => {
    vi.stubGlobal('navigator', undefined)
    const manager = createPermissionManager()

    await expect(manager.query('geolocation')).resolves.toEqual({
      state: 'unsupported',
      supported: false,
      reason: 'api-unavailable',
    })
    await expect(manager.request('camera')).resolves.toEqual({
      state: 'unsupported',
      supported: false,
      reason: 'api-unavailable',
    })
  })

  it('should report environment helpers deterministically', () => {
    expect(typeof detectSecureContext()).toBe('boolean')
    expect(typeof hasDocument()).toBe('boolean')
    expect(typeof hasBrowserGlobals()).toBe('boolean')
  })
})
