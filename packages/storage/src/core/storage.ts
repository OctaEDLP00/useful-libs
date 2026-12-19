import type {
  CreateStorageOptions,
  DefineOptions,
  StandardSchema,
  Storage,
  StorageEntry,
} from './types.js'
import { memoryAdapter } from '../adapters/memory.js'
import { jsonSerializer } from './serializers.js'
import { defineEntry } from './definition.js'
import { isEnvelope } from './versions.js'
import { runMigrations } from './migrations.js'

async function assertValid(schema: StandardSchema, value: unknown, key: string): Promise<void> {
  const result = await schema['~standard'].validate(value)
  if ('issues' in result && result.issues.length > 0) {
    throw new Error(
      `Storage validation failed for key "${key}": ${result.issues.map(i => i.message).join(', ')}`,
    )
  }
}

/**
 * Creates a type-safe storage instance.
 *
 * Values are serialized (JSON by default) through the adapter. When
 * `version` is configured, values persist as `{ v, data }` envelopes
 * and reads migrate stale data forward, persisting the result.
 * Schemas validate on both write and read.
 *
 * @param options - Adapter, serializer, schemas, version and migrations.
 * @example
 * ```ts
 * const storage = createStorage({ version: 2 })
 * await storage.set('theme', 'dark')
 * await storage.get('theme') // 'dark'
 * ```
 */
export function createStorage(options: CreateStorageOptions = {}): Storage {
  const adapter = options.adapter ?? memoryAdapter()
  const serializer = options.serializer ?? jsonSerializer
  const schemas = options.schemas ?? {}
  const version = options.version
  const migrations = options.migrations

  async function readValue(key: string, schema?: StandardSchema): Promise<unknown> {
    const raw = await adapter.get(key)
    if (raw === null) return undefined
    let data: unknown = serializer.deserialize(raw)
    if (version !== undefined) {
      const storedVersion = isEnvelope(data) ? data.v : 0
      const payload = isEnvelope(data) ? data.data : data
      if (storedVersion !== version) {
        data = await runMigrations(payload, storedVersion, version, migrations)
        await adapter.set(key, serializer.serialize({ v: version, data }))
      } else {
        data = payload
      }
    }
    if (schema) await assertValid(schema, data, key)
    return data
  }

  async function writeValue(key: string, value: unknown, schema?: StandardSchema): Promise<void> {
    if (schema) await assertValid(schema, value, key)
    const stored = version === undefined ? value : { v: version, data: value }
    await adapter.set(key, serializer.serialize(stored))
  }

  return {
    async get<T = unknown>(key: string): Promise<T | undefined> {
      return (await readValue(key, schemas[key])) as T | undefined
    },
    async set(key: string, value: unknown): Promise<void> {
      await writeValue(key, value, schemas[key])
    },
    async remove(key: string): Promise<void> {
      await adapter.remove(key)
    },
    define<T>(key: string, options?: DefineOptions<T>): StorageEntry<T> {
      return defineEntry(key, options ?? {}, schemas[key], {
        read: (k, schema) => readValue(k, schema),
        write: (k, value, schema) => writeValue(k, value, schema),
        removeKey: k => adapter.remove(k),
      })
    },
  }
}
