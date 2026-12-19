/**
 * @module @useful-libs/storage/zod
 *
 * Optional Zod integration for `@useful-libs/storage`.
 *
 * Zod v4 implements Standard Schema natively, so its schemas work
 * directly in `schemas`/`define` — this subpath is a convenience
 * re-export keeping imports in one place.
 *
 * @example
 * ```ts
 * import { createStorage } from '@useful-libs/storage'
 * import { z } from '@useful-libs/storage/zod'
 *
 * const storage = createStorage({ schemas: { user: z.object({ name: z.string() }) } })
 * ```
 */

/**
 * Optional Zod integration internals for the `./zod` subpath.
 *
 * Zod v4 implements Standard Schema natively, so its schemas work directly in
 * `schemas`/`define`. This subpath re-exports `z` so imports stay in one place.
 */

export { z as zv4 } from 'zod/v4'
export { z } from 'zod/v4'
