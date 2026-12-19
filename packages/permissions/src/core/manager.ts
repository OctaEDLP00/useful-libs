import { createBuiltinAdapters } from '../adapters/index.js'
import { detectCapability } from '../capabilities/browser.js'
import { PermissionError, PermissionQueryError, PermissionUnsupportedError } from './errors.js'
import { createRegistry } from './registry.js'
import { unsupportedQueryResult, unsupportedRequestResult } from './results.js'
import type {
  ObserveOptions,
  PermissionAdapter,
  PermissionDefinitions,
  PermissionManager,
  PermissionObserver,
  PermissionQueryResult,
  PermissionRequestResult,
  QueryManyOptions,
} from './types.js'

/** Options for {@link createPermissionManager}. */
interface CreatePermissionManagerOptions {
  /**
   * Extra adapters registered after the built-ins. An adapter with the same
   * name as a built-in replaces it.
   */
  readonly adapters?: Iterable<PermissionAdapter>
  /** Register the built-in adapters. @default true */
  readonly builtins?: boolean
}

type ObserverListener = (states: Readonly<Record<string, PermissionQueryResult>>) => void

/**
 * Creates an isolated permission manager.
 *
 * @param options - Built-in registration and extra adapters.
 * @returns A {@link PermissionManager} that never shares state with other managers.
 * @example
 * ```ts
 * const manager = createPermissionManager()
 * const result = await manager.query('geolocation')
 * ```
 */
function createPermissionManager(options: CreatePermissionManagerOptions = {}): PermissionManager {
  const registry = createRegistry()

  if (options.builtins !== false) {
    for (const adapter of createBuiltinAdapters()) registry.register(adapter)
  }
  if (options.adapters) {
    for (const adapter of options.adapters) registry.register(adapter, { replace: true })
  }

  async function query(name: string): Promise<PermissionQueryResult> {
    const adapter = registry.getAdapter(name)
    if (!adapter) return unsupportedQueryResult('descriptor-unsupported')

    try {
      return await adapter.query()
    } catch (error) {
      if (error instanceof PermissionError) throw error
      throw new PermissionQueryError(`Failed to query permission "${name}"`, {
        permission: name,
        cause: error,
      })
    }
  }

  async function queryMany(
    names: readonly string[],
    queryOptions: QueryManyOptions = {},
  ): Promise<Record<string, PermissionQueryResult>> {
    const results: Record<string, PermissionQueryResult> = {}
    const uniqueNames = [...new Set(names)]

    if (queryOptions.sequential) {
      for (const name of uniqueNames) results[name] = await query(name)
      return results
    }

    const entries = await Promise.all(
      uniqueNames.map(async name => [name, await query(name)] as const),
    )
    for (const [name, result] of entries) results[name] = result
    return results
  }

  async function watch(
    name: string,
    listener: (result: PermissionQueryResult) => void,
  ): Promise<() => void> {
    const adapter = registry.getAdapter(name)

    if (!adapter) {
      throw new PermissionUnsupportedError(`No adapter registered for permission "${name}"`, {
        permission: name,
        reason: 'descriptor-unsupported',
      })
    }
    if (typeof adapter.watch !== 'function') {
      throw new PermissionUnsupportedError(`Permission "${name}" cannot be observed`, {
        permission: name,
        reason: 'environment',
      })
    }

    return adapter.watch(listener)
  }

  async function observe(
    names: readonly string[],
    observeOptions: ObserveOptions = {},
  ): Promise<PermissionObserver> {
    const states: Record<string, PermissionQueryResult> = {}
    const listeners = new Set<ObserverListener>()
    const unsubscribers: Array<() => void> = []
    const uniqueNames = [...new Set(names)]
    const immediateByDefault = observeOptions.immediate !== false

    let closed = false

    const snapshot = (): Readonly<Record<string, PermissionQueryResult>> => ({ ...states })
    const emit = (): void => {
      if (closed) return
      const value = snapshot()
      for (const listener of [...listeners]) listener(value)
    }

    Object.assign(states, await queryMany(uniqueNames))

    try {
      for (const name of uniqueNames) {
        if (!states[name].supported) continue

        const unsubscribe = await watch(name, result => {
          states[name] = result
          emit()
        })

        if (closed) {
          unsubscribe()
          continue
        }
        unsubscribers.push(unsubscribe)
      }
    } catch (error) {
      closed = true
      for (const unsubscribe of unsubscribers.splice(0)) unsubscribe()
      listeners.clear()
      throw error
    }

    return {
      get states() {
        return snapshot()
      },
      subscribe(listener, subscribeOptions: ObserveOptions = {}) {
        if (closed) throw new PermissionError('Permission observer is closed')

        listeners.add(listener)
        if ((subscribeOptions.immediate ?? immediateByDefault) !== false) listener(snapshot())

        return () => {
          listeners.delete(listener)
        }
      },
      close() {
        if (closed) return
        closed = true
        for (const unsubscribe of unsubscribers.splice(0)) unsubscribe()
        listeners.clear()
      },
    }
  }

  function request<K extends keyof PermissionDefinitions>(
    name: K,
    requestOptions?: PermissionDefinitions[K]['options'],
  ): Promise<PermissionRequestResult<PermissionDefinitions[K]['value']>>
  function request<TValue = unknown>(
    name: string,
    requestOptions?: unknown,
  ): Promise<PermissionRequestResult<TValue>>
  async function request(
    name: string,
    requestOptions?: unknown,
  ): Promise<PermissionRequestResult<unknown>> {
    const adapter = registry.getAdapter(name)

    if (!adapter || typeof adapter.request !== 'function') {
      return unsupportedRequestResult('descriptor-unsupported')
    }

    return adapter.request(requestOptions)
  }

  return {
    register: (adapter, registerOptions) => registry.register(adapter, registerOptions),
    unregister: name => registry.unregister(name),
    has: name => registry.has(name),
    getAdapter: name => registry.getAdapter(name),
    names: () => registry.names(),
    query,
    queryMany,
    request,
    watch,
    observe,
    capability: name => detectCapability(registry.getAdapter(name)),
    isSupported: name => detectCapability(registry.getAdapter(name)).supported,
  }
}

/**
 * Shared default manager.
 *
 * Prefer {@link createPermissionManager} in tests or when multiple isolated
 * registries are needed.
 */
const permissions: PermissionManager = createPermissionManager()

export { createPermissionManager, permissions }
export type { CreatePermissionManagerOptions }
