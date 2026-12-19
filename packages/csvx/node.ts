/**
 * @module @useful-libs/csvx/node
 *
 * Node.js-only CSV readers. Import from `@useful-libs/csvx/node`:
 *
 * ```ts
 * import { NodeCSVReader, NodeStreamCSVReader } from '@useful-libs/csvx/node'
 * ```
 *
 * Do not import this entry in browser code — it depends on `node:fs`.
 */

export * from './src/node/NodeCSVReader.js'
export * from './src/async/NodeStreamCSVReader.js'
