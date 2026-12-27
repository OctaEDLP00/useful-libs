/** Raw string persistence backend. */
export interface StorageAdapter {
  /** Reads a raw value (`null` when missing). */
  get(key: string): Promise<string | null>
  /** Writes a raw value. */
  set(key: string, value: string): Promise<void>
  /** Deletes a key. */
  remove(key: string): Promise<void>
}

/** Value `<->` string conversion. */
export interface Serializer {
  /** Encodes a value for storage. */
  serialize(value: unknown): string
  /** Decodes a stored value. */
  deserialize(raw: string): unknown
}

/** Single validation issue. */
export interface StandardSchemaIssue {
  message: string
}

/** Success/failure outcome of a schema validation. */
export type StandardSchemaOutcome<V = unknown> =
  { value: V } | { issues: ReadonlyArray<StandardSchemaIssue> }

/**Array<>
 * Minimal Standard Schema (`StandardSchemaV1`) shape consumed by the core.
 * Implemented natively by Zod v4, Valibot and ArkType.
 */
export interface StandardSchema<V = unknown> {
  readonly '~standard': {
    readonly version: 1
    readonly vendor: string
    readonly validate: (
      value: unknown,
    ) => StandardSchemaOutcome<V> | Promise<StandardSchemaOutcome<V>>
  }
}

/** Key-to-schema map for per-key validation. */
export type StorageSchemas = Record<string, StandardSchema>

/** Version-to-migration map (`{ [targetVersion]: migrateFn }`). */
export type StorageMigrations = Record<number, (data: unknown) => unknown | Promise<unknown>>

/** Options accepted by `createStorage`. */
export interface CreateStorageOptions {
  /** Backend (fresh memory adapter by default). */
  adapter?: StorageAdapter
  /** Value codec (JSON by default). */
  serializer?: Serializer
  /** Per-key schemas for validation. */
  schemas?: StorageSchemas
  /** Current data version (no envelopes/migrations when omitted). */
  version?: number
  /** Migrations keyed by target version. */
  migrations?: StorageMigrations
}

/** Options accepted by `define`. */
export interface DefineOptions<T> {
  /** Schema for this entry (falls back to the `schemas` map). */
  schema?: StandardSchema<T>
  /** Value returned when the key is missing. */
  default?: T
}

/** Entry handle created by `define` without a default. */
export interface StorageEntry<T> {
  /** Reads the value (`undefined` when missing). */
  get(): Promise<T | undefined>
  /** Validates (when configured) and writes the value. */
  set(value: T): Promise<void>
  /** Deletes the key. */
  remove(): Promise<void>
  /** Reads, transforms and writes back, returning the new value. */
  update(updater: (current: T | undefined) => T): Promise<T>
}

/** Entry handle created by `define` with a default. */
export interface DefinedStorageEntry<T> extends Omit<StorageEntry<T>, 'get' | 'update'> {
  /** Reads the value (the default when missing). */
  get(): Promise<T>
  /** Reads (default when missing), transforms and writes back. */
  update(updater: (current: T) => T): Promise<T>
}

/** Storage instance created by `createStorage`. */
export interface Storage {
  /** Reads and validates a value (`undefined` when missing). */
  get<T = unknown>(key: string): Promise<T | undefined>
  /** Validates (when configured) and writes a value. */
  set(key: string, value: unknown): Promise<void>
  /** Deletes a key. */
  remove(key: string): Promise<void>
  /** Defines a scoped entry with its own schema/default. */
  define<T>(key: string, options: DefineOptions<T> & { default: T }): DefinedStorageEntry<T>
  /** Defines a scoped entry with its own schema/default. */
  define<T>(key: string, options?: DefineOptions<T>): StorageEntry<T>
}
