import { spawn, type SpawnOptionsWithoutStdio } from 'node:child_process'
import { ChainState, CommandResult, CommandStep, StepBuilder, StepInput } from './types.js'

/**
 * Error thrown when a spawned command fails.
 *
 * Carries the exit code plus any output captured before the failure,
 * so callers can inspect `stderr` without re-running the command.
 */
export class CommandError extends Error {
  /** Process exit code (`null` when the process never spawned, e.g. missing binary). */
  readonly code: number | null
  /** Output captured on stdout before the failure. */
  readonly stdout: string
  /** Output captured on stderr before the failure. */
  readonly stderr: string

  constructor(message: string, code: number | null, stdout = '', stderr = '') {
    super(message)
    this.name = 'CommandError'
    this.code = code
    this.stdout = stdout
    this.stderr = stderr
  }
}

/**
 *
 */
export class CommandExecutor {
  static spawn(
    command: string,
    args: Array<string> = [],
    options: SpawnOptionsWithoutStdio = {},
  ): Promise<CommandResult> {
    return new Promise((resolve, reject) => {
      let settled = false
      const fail = (error: Error): void => {
        if (!settled) {
          settled = true
          reject(error)
        }
      }

      let child
      try {
        // No shell on POSIX: with `shell: true` Node concatenates argv
        // unescaped (DEP0190), so values with spaces/parens break
        // (e.g. `commit('fix (urgent)')`). Windows keeps the shell so
        // `.cmd` shims (`npm`, `yarn`) still resolve.
        child = spawn(command, args, { ...options, shell: process.platform === 'win32' })
      } catch (error) {
        fail(error instanceof Error ? error : new Error(String(error)))
        return
      }

      let stdout = ''
      let stderr = ''

      child.stdout?.on('data', data => {
        stdout += data.toString()
      })

      child.stderr?.on('data', data => {
        stderr += data.toString()
      })

      child.on('error', (error: Error) => {
        fail(
          new CommandError(`Failed to spawn "${command}": ${error.message}`, null, stdout, stderr),
        )
      })

      child.on('close', code => {
        if (settled) return
        settled = true
        if (code === 0) {
          resolve({ stdout, stderr })
        } else {
          reject(
            new CommandError(
              `Command failed with exit code ${code}: ${stderr}`,
              code,
              stdout,
              stderr,
            ),
          )
        }
      })
    })
  }
}

function normalizeStep(binary: string, input: StepInput): CommandStep {
  return Array.isArray(input) ? { command: binary, args: input } : input
}

export function createTool<TApi extends object>(
  binary: string,
  spec: Record<string, StepBuilder>,
): TApi {
  const enqueueInto = (state: ChainState, input: StepInput): void => {
    const step = normalizeStep(binary, input)
    const run = () => CommandExecutor.spawn(step.command, step.args)
    state.current = state.current ? state.current.then(run) : run()
  }

  const createProxy = (state: ChainState, isRoot: boolean): TApi => {
    const proxy = new Proxy({} as TApi, {
      get(_target, prop) {
        if (prop === 'then' || prop === 'catch' || prop === 'finally') {
          const pending = state.current ?? Promise.resolve({ stdout: '', stderr: '' })
          const method = pending[prop]
          return typeof method === 'function' ? method.bind(pending) : undefined
        }
        if (typeof prop === 'string' && prop in spec) {
          return (...args: Array<unknown>) => {
            if (isRoot) {
              // A fresh chain per top-level call: settled/rejected chains
              // never leak into later uses of the tool.
              const fresh: ChainState = { current: null }
              enqueueInto(fresh, spec[prop](...args))
              return createProxy(fresh, false)
            }
            enqueueInto(state, spec[prop](...args))
            return proxy
          }
        }
        return undefined
      },
    })
    return proxy
  }

  return createProxy({ current: null }, true)
}
