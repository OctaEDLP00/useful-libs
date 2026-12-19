import { PermissionAdapterError } from './errors.js'
import type { PermissionAdapter, PermissionRegistry, RegisterPermissionOptions } from './types.js'

/**
 * Creates an adapter registry.
 *
 * @param initial - Adapters registered up front. Duplicate names throw.
 * @returns A mutable {@link PermissionRegistry}.
 * @example
 * ```ts
 * const registry = createRegistry([myAdapter])
 * registry.getAdapter('my-feature')
 * ```
 */
function createRegistry(initial?: Iterable<PermissionAdapter>): PermissionRegistry {
  const adapters = new Map<string, PermissionAdapter>()

  const registry: PermissionRegistry = {
    register(adapter, options: RegisterPermissionOptions = {}) {
      if (!adapter || typeof adapter.name !== 'string' || adapter.name.length === 0) {
        throw new PermissionAdapterError('Adapter must expose a non-empty name')
      }
      if (typeof adapter.query !== 'function') {
        throw new PermissionAdapterError(`Adapter "${adapter.name}" must implement query()`, {
          permission: adapter.name,
        })
      }
      if (typeof adapter.isSupported !== 'function') {
        throw new PermissionAdapterError(`Adapter "${adapter.name}" must implement isSupported()`, {
          permission: adapter.name,
        })
      }
      if (adapters.has(adapter.name) && options.replace !== true) {
        throw new PermissionAdapterError(`Adapter "${adapter.name}" is already registered`, {
          permission: adapter.name,
        })
      }
      adapters.set(adapter.name, adapter)
    },
    unregister(name) {
      return adapters.delete(name)
    },
    has(name) {
      return adapters.has(name)
    },
    getAdapter(name) {
      return adapters.get(name)
    },
    names() {
      return [...adapters.keys()]
    },
    clear() {
      adapters.clear()
    },
  }

  if (initial) {
    for (const adapter of initial) registry.register(adapter)
  }

  return registry
}

export { createRegistry }
