import { describe, expect, it, vi } from 'vitest'
import {
  createPermissionManager,
  detectCapability,
  isSecureContext,
  type CapabilityResult,
  type PermissionAdapter,
} from '../src/index.js'

function createAdapter(
  overrides: Partial<PermissionAdapter> & { name: string },
): PermissionAdapter {
  return {
    isSupported: () => true,
    query: async () => ({ state: 'prompt', supported: true }),
    ...overrides,
  }
}

describe('capabilities', () => {
  it('should report unregistered permissions as unavailable', () => {
    const manager = createPermissionManager({ builtins: false })

    expect(manager.capability('nope')).toEqual({
      supported: false,
      secureContext: isSecureContext(),
      reason: 'api-unavailable',
    })
  })

  it('should report a missing API', () => {
    const adapter = createAdapter({ name: 'feature', isSupported: () => false })

    expect(detectCapability(adapter)).toEqual({
      supported: false,
      secureContext: isSecureContext(),
      reason: 'api-unavailable',
    })
  })

  it('should report an insecure context as insecure-context', () => {
    vi.stubGlobal('isSecureContext', false)
    const adapter = createAdapter({
      name: 'feature',
      requirements: ['secure-context'],
    })

    expect(detectCapability(adapter)).toEqual({
      supported: false,
      secureContext: false,
      reason: 'insecure-context',
    })
  })

  it('should report a supported API in a secure context', () => {
    vi.stubGlobal('isSecureContext', true)
    const adapter = createAdapter({
      name: 'feature',
      requirements: ['secure-context'],
    })

    const expected: CapabilityResult = { supported: true, secureContext: true }
    expect(detectCapability(adapter)).toEqual(expected)
  })

  it('should not require a secure context for adapters without the requirement', () => {
    vi.stubGlobal('isSecureContext', false)
    const adapter = createAdapter({ name: 'feature', isSupported: () => true })

    expect(detectCapability(adapter).supported).toBe(true)
  })

  it('should report isSupported() failures as environment errors', () => {
    const adapter = createAdapter({
      name: 'feature',
      isSupported: () => {
        throw new Error('weird environment')
      },
    })

    expect(detectCapability(adapter)).toEqual({
      supported: false,
      secureContext: isSecureContext(),
      reason: 'environment',
    })
  })

  it('should expose isSupported() as a shorthand', () => {
    const manager = createPermissionManager({
      builtins: false,
      adapters: [createAdapter({ name: 'feature' })],
    })

    expect(manager.isSupported('feature')).toBe(true)
    expect(manager.isSupported('nope')).toBe(false)
  })
})
