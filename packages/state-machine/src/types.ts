/** Transitions out of one state, keyed by event. */
interface StateConfig<S extends string, E extends string> {
  on?: Partial<Record<E, S>>
}

/** Machine definition: initial state plus one entry per state. */
interface MachineConfig<S extends string, E extends string> {
  initial: S
  states: Record<S, StateConfig<S, E>>
}

/** Live machine created by `createMachine`. */
interface Machine<S extends string, E extends string> {
  /** Current state. */
  readonly state: S
  /**
   * Sends an event, transitioning when defined.
   *
   * @param event - Event name.
   * @returns Whether a transition happened.
   */
  send(event: E): boolean
  /** Returns to the initial state. */
  reset(): void
}

export type { StateConfig, MachineConfig, Machine }
