/**
 * @module @useful-libs/storage/valibot
 *
 * Optional Valibot integration for `@useful-libs/storage`.
 *
 * Valibot implements Standard Schema natively, so its schemas work
 * directly in `schemas`/`define` — this subpath is a convenience
 * re-export keeping imports in one place.
 *
 * @example
 * ```ts
 * import { createStorage } from '@useful-libs/storage'
 * import * as v from '@useful-libs/storage/valibot'
 *
 * const storage = createStorage({ schemas: { user: v.object({ name: v.string() }) } })
 * ```
 */

export * as v from 'valibot'
