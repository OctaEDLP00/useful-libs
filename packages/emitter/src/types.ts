/** Maps event names to their listener argument tuples. */
type EventMap = Record<string, Array<unknown>>

/** Listener receiving the args of its event. */
type EventHandler<Args extends Array<unknown> = Array<unknown>> = (...args: Args) => void

/** Typed event emitter created by {@link createEmitter}. */
interface Emitter<Events extends EventMap> {
  /**
   * Subscribes a handler, returning an unsubscribe function.
   *
   * @param event - Event name.
   * @param handler - Called with the emitted args.
   * @returns Unsubscribe function.
   */
  on<K extends keyof Events>(event: K, handler: (...args: Events[K]) => void): () => void
  /**
   * Removes a previously subscribed handler (no-op when absent).
   *
   * @param event - Event name.
   * @param handler - Handler to remove.
   */
  off<K extends keyof Events>(event: K, handler: (...args: Events[K]) => void): void
  /**
   * Subscribes a handler that auto-removes after the first emit.
   *
   * @param event - Event name.
   * @param handler - Called once with the emitted args.
   */
  once<K extends keyof Events>(event: K, handler: (...args: Events[K]) => void): void
  /**
   * Calls handlers in registration order. Handler errors propagate.
   *
   * @param event - Event name.
   * @param args - Arguments forwarded to handlers.
   */
  emit<K extends keyof Events>(event: K, ...args: Events[K]): void
  /**
   * Removes all handlers of one event, or every handler when omitted.
   *
   * @param event - Optional event name.
   */
  clear(event?: keyof Events): void
}

export type { EventMap, EventHandler, Emitter }
