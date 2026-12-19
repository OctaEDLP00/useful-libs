import type { Emitter, EventHandler, EventMap } from './types.js'

/**
 * Creates a typed event emitter.
 *
 * @returns An {@link Emitter} keyed by the `Events` map.
 * @example
 * ```ts
 * const emitter = createEmitter<{ data: [value: string] }>()
 * const off = emitter.on('data', v => console.log(v))
 * emitter.emit('data', 'x')
 * off()
 * ```
 */
export function createEmitter<Events extends EventMap>(): Emitter<Events> {
  const handlers = new Map<string, Set<EventHandler>>()

  const get = (event: string): Set<EventHandler> => {
    let set = handlers.get(event)
    if (!set) {
      set = new Set()
      handlers.set(event, set)
    }
    return set
  }

  return {
    on(event, handler) {
      const key = event as string
      get(key).add(handler as EventHandler)
      return () => {
        handlers.get(key)?.delete(handler as EventHandler)
      }
    },
    off(event, handler) {
      handlers.get(event as string)?.delete(handler as EventHandler)
    },
    once(event, handler) {
      const key = event as string
      const wrapper = ((...args: Array<unknown>) => {
        handlers.get(key)?.delete(wrapper)
        ;(handler as EventHandler)(...args)
      }) as EventHandler
      get(key).add(wrapper)
    },
    emit(event, ...args) {
      for (const handler of [...(handlers.get(event as string) ?? [])]) {
        handler(...args)
      }
    },
    clear(event) {
      if (event === undefined) handlers.clear()
      else handlers.delete(event as string)
    },
  }
}
