import { createTool } from '../core/command.js'
import type { Chainable, StepBuilder } from '../core/types.js'

export interface Yarn extends Chainable {
  install(options?: Array<string>): Yarn
  add(packages?: Array<string>, options?: Array<string>): Yarn
  remove(packages?: Array<string>, options?: Array<string>): Yarn
  upgrade(packages?: Array<string>, options?: Array<string>): Yarn
  run(script: string, args?: Array<string>, options?: Array<string>): Yarn
  list(options?: Array<string>): Yarn
  outdated(options?: Array<string>): Yarn
  exec(command: string, args?: Array<string>, options?: Array<string>): Yarn
  publish(options?: Array<string>): Yarn
  test(options?: Array<string>): Yarn
}

const spec = {
  install: (options: Array<string> = []) => ['install', ...options],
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
  upgrade: (packages: Array<string> = [], options: Array<string> = []) => [
    'upgrade',
    ...packages,
    ...options,
  ],
  // NOTE: no `--` separator here — Yarn v1 passes extra args through directly.
  run: (script: string, args: Array<string> = [], options: Array<string> = []) => [
    'run',
    script,
    ...args,
    ...options,
  ],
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
}

export const Yarn: Yarn = createTool<Yarn>('yarn', spec as unknown as Record<string, StepBuilder>)
