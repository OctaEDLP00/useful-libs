import type { Machine, MachineConfig } from './types.js'

/**
 * Creates a finite state machine with predictable transitions.
 *
 * States and events infer as string-literal unions from the config;
 * unknown initial states and transition targets throw at creation.
 *
 * @param config - Initial state plus one entry per state.
 * @example
 * ```ts
 * const m = createMachine({
 *   initial: 'idle',
 *   states: { idle: { on: { START: 'loading' } }, loading: {} },
 * })
 * m.send('START') // true
 * m.state // 'loading'
 * ```
 */
export function createMachine<S extends string, E extends string>(
  config: MachineConfig<S, E>,
): Machine<S, E> {
  const { initial, states } = config
  if (states[initial] == null) {
    throw new Error(`Unknown initial state: ${initial}`)
  }
  for (const state of Object.keys(states) as Array<S>) {
    const on = states[state].on
    if (on == null) continue
    for (const event of Object.keys(on) as Array<E>) {
      const target = on[event]
      if (target == null) continue
      if (states[target] == null) {
        throw new Error(`Unknown target state: ${target} (from "${state}")`)
      }
    }
  }

  let current = initial
  return {
    get state(): S {
      return current
    },
    send(event: E): boolean {
      const next = states[current]?.on?.[event]
      if (next == null) return false
      current = next
      return true
    },
    reset(): void {
      current = initial
    },
  }
}
