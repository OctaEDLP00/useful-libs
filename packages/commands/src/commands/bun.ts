import { createTool } from '../core/command.js'
import type { Chainable, StepBuilder } from '../core/types.js'

/** Appends script args after a `--` separator. */
function withRunArgs(script: string, args: Array<string>, options: Array<string>): Array<string> {
  return ['run', script, ...(args.length > 0 ? ['--', ...args] : []), ...options]
}

export interface Bun extends Chainable {
  install(packages?: Array<string>, options?: Array<string>): Bun
  add(packages?: Array<string>, options?: Array<string>): Bun
  remove(packages?: Array<string>, options?: Array<string>): Bun
  update(packages?: Array<string>, options?: Array<string>): Bun
  run(script: string, args?: Array<string>, options?: Array<string>): Bun
  test(options?: Array<string>): Bun
  outdated(options?: Array<string>): Bun
  publish(options?: Array<string>): Bun
  ci(options?: Array<string>): Bun
  pm(...args: Array<string>): Bun
  x(pkg: string, args?: Array<string>, options?: Array<string>): Bun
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
  test: (options: Array<string> = []) => ['test', ...options],
  outdated: (options: Array<string> = []) => ['outdated', ...options],
  publish: (options: Array<string> = []) => ['publish', ...options],
  ci: (options: Array<string> = []) => ['install', '--frozen-lockfile', ...options],
  pm: (...args: Array<string>) => ['pm', ...args],
  x: (pkg: string, args: Array<string> = [], options: Array<string> = []) => ({
    command: 'bunx',
    args: [pkg, ...args, ...options],
  }),
}

export const Bun: Bun = createTool<Bun>('bun', spec as unknown as Record<string, StepBuilder>)
