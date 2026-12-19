/**
 * @module @useful-libs/storage/arktype
 *
 * Optional ArkType integration for `@useful-libs/storage`.
 *
 * ArkType implements Standard Schema natively, so its schemas work
 * directly in `schemas`/`define` — this subpath is a convenience
 * re-export keeping imports in one place.
 *
 * @example
 * ```ts
 * import { createStorage } from '@useful-libs/storage'
 * import { type } from '@useful-libs/storage/arktype'
 *
 * const storage = createStorage({ schemas: { user: type({ name: 'string' }) } })
 * ```
 */

export { type } from 'arktype'
