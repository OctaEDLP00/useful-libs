import type { DefineOptions, StandardSchema, StorageEntry } from './types.js'

/** Bound storage operations backing an entry. */
export interface EntryDeps {
  read: (key: string, schema?: StandardSchema) => Promise<unknown>
  write: (key: string, value: unknown, schema?: StandardSchema) => Promise<void>
  removeKey: (key: string) => Promise<void>
}

/**
 * Builds a scoped entry for one key with its own schema/default.
 *
 * @param key - Storage key.
 * @param options - Entry schema (falls back to `mapSchema`) and default.
 * @param mapSchema - Schema from the `schemas` map, if any.
 * @param deps - Bound read/write/remove operations.
 */
export function defineEntry<T>(
  key: string,
  options: DefineOptions<T>,
  mapSchema: StandardSchema | undefined,
  deps: EntryDeps,
): StorageEntry<T> {
  const schema = options.schema ?? mapSchema
  const entry: StorageEntry<T> = {
    async get(): Promise<T | undefined> {
      const value = (await deps.read(key, schema)) as T | undefined
      return value === undefined ? options.default : value
    },
    async set(value: T): Promise<void> {
      await deps.write(key, value, schema)
    },
    async remove(): Promise<void> {
      await deps.removeKey(key)
    },
    async update(updater: (current: T | undefined) => T): Promise<T> {
      const next = updater(await entry.get())
      await entry.set(next)
      return next
    },
  }
  return entry
}
