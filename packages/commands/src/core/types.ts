export interface CommandResult {
  stdout: string
  stderr: string
}

/** A single queued step: binary + argv. */
export interface CommandStep {
  command: string
  args: Array<string>
}

/**
 * Thenable chain handle. Awaiting it runs every queued step in order and
 * resolves with the **last** step's result; a failure skips the remaining
 * steps and rejects with the error.
 */
export interface Chainable extends PromiseLike<CommandResult> {
  catch<TResult = never>(
    onrejected?: ((reason: unknown) => TResult | PromiseLike<TResult>) | null,
  ): Promise<CommandResult | TResult>
  finally(onfinally?: (() => void) | null): Promise<CommandResult>
}

export type StepInput = Array<string> | CommandStep
export type StepBuilder = (...args: Array<unknown>) => StepInput

/**
 * Builds a fluent, eagerly-executed command chain for one tool.
 *
 * Each method call spawns its step immediately (chained after the previous
 * one), so `Tool.a().b().c()` runs `a`, then `b`, then `c` — no terminal
 * `.run()` call needed. Awaiting (or `.catch()`) settles with the last
 * step's result; a rejected step skips the rest of the chain.
 *
 * Always `await` (or `.catch()`) a chain: unobserved rejections from
 * floating chains surface as `unhandledRejection` warnings.
 *
 * @param binary - Default binary for steps declared as plain argv arrays.
 * @param spec - Method name → argv builder. Builders may also return a full
 * `{ command, args }` step to override the binary (e.g. `bunx`, `docker compose`).
 */
export interface ChainState {
  current: Promise<CommandResult> | null
}
