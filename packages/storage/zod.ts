/**
 * @module @useful-libs/storage/zod
 *
 * Optional Zod integration entry. Re-exports the implementation in
 * `./src/integrations/zod.js` so the published `./zod.js` artifact
 * lands at the package root, matching the `./zod` export subpath.
 */

export * from './src/integrations/zod.js'
