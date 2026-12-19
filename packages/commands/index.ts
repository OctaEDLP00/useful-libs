/**
 * Fluent, chainable command-line builders.
 *
 * Each tool exposes chainable methods that run sequentially when awaited:
 *
 * ```ts
 * import { Git } from '@useful-libs/commands'
 *
 * await Git.init().remote().commit('example commit').push()
 * ```
 *
 * For one-off execution without chaining, every chain is a `PromiseLike`
 * resolving to the last step's {@link CommandResult}. Unhandled chains run
 * eagerly, so always `await` (or `.catch()`) them.
 */

export * from './src/core/command.js'
export * from './src/commands/git.js'
export * from './src/commands/npm.js'
export * from './src/commands/pnpm.js'
export * from './src/commands/yarn.js'
export * from './src/commands/bun.js'
export * from './src/commands/docker.js'
export * from './src/commands/gh.js'
