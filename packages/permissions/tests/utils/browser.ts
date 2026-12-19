import { vi } from 'vitest'
import type { PermissionStatusLike } from '../../src/index.js'

/** Descriptor passed to the mocked `navigator.permissions.query()`. */
type Descriptor = { name: string } & Record<string, unknown>

/** Minimal `PermissionStatus` with manual event emission. */
class FakePermissionStatus implements PermissionStatusLike {
  state: string
  readonly listeners = new Set<() => void>()

  constructor(state = 'prompt') {
    this.state = state
  }

  addEventListener(_type: 'change', listener: () => void): void {
    this.listeners.add(listener)
  }

  removeEventListener(_type: 'change', listener: () => void): void {
    this.listeners.delete(listener)
  }

  emit(state?: string): void {
    if (state !== undefined) this.state = state
    for (const listener of [...this.listeners]) listener()
  }
}

/** Stubs `globalThis.navigator`. */
function stubNavigator(value: unknown): void {
  vi.stubGlobal('navigator', value)
}

/** Builds a `navigator.permissions` mock around a resolver. */
function createPermissionsMock(
  resolve: (descriptor: Descriptor) => PermissionStatusLike | Promise<PermissionStatusLike>,
): { query: ReturnType<typeof vi.fn> } {
  return {
    query: vi.fn(async (descriptor: Descriptor) => resolve(descriptor)),
  }
}

/** Stubs `navigator` with only a Permissions API. */
function stubPermissions(
  resolve: (descriptor: Descriptor) => PermissionStatusLike | Promise<PermissionStatusLike>,
): { query: ReturnType<typeof vi.fn> } {
  const permissions = createPermissionsMock(resolve)
  stubNavigator({ permissions })
  return permissions
}

/** Creates a DOMException-shaped error without depending on the DOM lib runtime. */
function domError(name: string, message = name): Error {
  const error = new Error(message)
  error.name = name
  return error
}

export { FakePermissionStatus, createPermissionsMock, domError, stubNavigator, stubPermissions }
export type { Descriptor }
