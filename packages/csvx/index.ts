/**
 * @module @useful-libs/csvx
 *
 * CSV parsing, serialization, and table operations.
 *
 * This entry is browser-safe: it never imports Node.js built-ins.
 * Node-only readers (`NodeCSVReader`, `NodeStreamCSVReader`) live in
 * the `@useful-libs/csvx/node` subpath so browser bundlers (Vite,
 * webpack) don't pull `node:fs` into client code.
 */

export * from './src/core/CSVTable.js'
export * from './src/core/CSVParser.js'
export * from './src/core/CSVSerializer.js'

export * from './src/browser/BrowserCSVReader.js'
export * from './src/async/parseAsync.js'

export type * from './src/core/types.js'
