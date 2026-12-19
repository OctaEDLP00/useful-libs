/**
 * @module @useful-libs/storage/arktype
 *
 * Optional ArkType integration entry. Re-exports the implementation in
 * `./src/integrations/arktype.js` so the published `./arktype.js`
 * artifact lands at the package root, matching the `./arktype` export
 * subpath.
 */

export * from './src/integrations/arktype.js'
