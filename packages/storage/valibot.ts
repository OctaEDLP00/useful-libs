/**
 * @module @useful-libs/storage/valibot
 *
 * Optional Valibot integration entry. Re-exports the implementation in
 * `./src/integrations/valibot.js` so the published `./valibot.js`
 * artifact lands at the package root, matching the `./valibot` export
 * subpath.
 */

export * from './src/integrations/valibot.js'
