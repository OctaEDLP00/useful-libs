import { createTool } from '../core/command.js'
import type { Chainable, StepBuilder } from '../core/types.js'

/** Appends script args after a `--` separator, as `pnpm run` requires. */
function withRunArgs(script: string, args: Array<string>, options: Array<string>): Array<string> {
  return ['run', script, ...(args.length > 0 ? ['--', ...args] : []), ...options]
}

export interface Pnpm extends Chainable {
  install(packages?: Array<string>, options?: Array<string>): Pnpm
  add(packages?: Array<string>, options?: Array<string>): Pnpm
  remove(packages?: Array<string>, options?: Array<string>): Pnpm
  update(packages?: Array<string>, options?: Array<string>): Pnpm
  run(script: string, args?: Array<string>, options?: Array<string>): Pnpm
  list(options?: Array<string>): Pnpm
  outdated(options?: Array<string>): Pnpm
  exec(command: string, args?: Array<string>, options?: Array<string>): Pnpm
  dlx(pkg: string, args?: Array<string>, options?: Array<string>): Pnpm
  publish(options?: Array<string>): Pnpm
  test(options?: Array<string>): Pnpm
  ci(options?: Array<string>): Pnpm
}

const spec = {
  install: (packages: Array<string> = [], options: Array<string> = []) => [
    'install',
    ...packages,
    ...options,
  ],
  add: (packages: Array<string> = [], options: Array<string> = []) => [
    'add',
    ...packages,
    ...options,
  ],
  remove: (packages: Array<string> = [], options: Array<string> = []) => [
    'remove',
    ...packages,
    ...options,
  ],
  update: (packages: Array<string> = [], options: Array<string> = []) => [
    'update',
    ...packages,
    ...options,
  ],
  run: (script: string, args: Array<string> = [], options: Array<string> = []) =>
    withRunArgs(script, args, options),
  list: (options: Array<string> = []) => ['list', ...options],
  outdated: (options: Array<string> = []) => ['outdated', ...options],
  exec: (command: string, args: Array<string> = [], options: Array<string> = []) => [
    'exec',
    command,
    ...args,
    ...options,
  ],
  dlx: (pkg: string, args: Array<string> = [], options: Array<string> = []) => [
    'dlx',
    pkg,
    ...args,
    ...options,
  ],
  publish: (options: Array<string> = []) => ['publish', ...options],
  test: (options: Array<string> = []) => ['test', ...options],
  ci: (options: Array<string> = []) => ['install', '--frozen-lockfile', ...options],
}

export const Pnpm: Pnpm = createTool<Pnpm>('pnpm', spec as unknown as Record<string, StepBuilder>)
