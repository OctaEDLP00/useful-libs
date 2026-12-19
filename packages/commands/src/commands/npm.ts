import { createTool } from '../core/command.js'
import type { Chainable, StepBuilder } from '../core/types.js'

/** Appends script args after a `--` separator, as `npm run` requires. */
function withRunArgs(script: string, args: Array<string>, options: Array<string>): Array<string> {
  return ['run', script, ...(args.length > 0 ? ['--', ...args] : []), ...options]
}

export interface Npm extends Chainable {
  install(packages?: Array<string>, options?: Array<string>): Npm
  uninstall(packages?: Array<string>, options?: Array<string>): Npm
  update(packages?: Array<string>, options?: Array<string>): Npm
  run(script: string, args?: Array<string>, options?: Array<string>): Npm
  list(options?: Array<string>): Npm
  outdated(options?: Array<string>): Npm
  exec(command: string, args?: Array<string>, options?: Array<string>): Npm
  publish(options?: Array<string>): Npm
  test(options?: Array<string>): Npm
  ci(options?: Array<string>): Npm
  init(options?: Array<string>): Npm
}

const spec = {
  install: (packages: Array<string> = [], options: Array<string> = []) => [
    'install',
    ...packages,
    ...options,
  ],
  uninstall: (packages: Array<string> = [], options: Array<string> = []) => [
    'uninstall',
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
  publish: (options: Array<string> = []) => ['publish', ...options],
  test: (options: Array<string> = []) => ['test', ...options],
  ci: (options: Array<string> = []) => ['ci', ...options],
  init: (options: Array<string> = ['-y']) => ['init', ...options],
}

export const Npm: Npm = createTool<Npm>('npm', spec as unknown as Record<string, StepBuilder>)
