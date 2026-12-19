# @useful-libs/storage

Type-safe storage with adapters, serializers, versions and migrations. Core stays small and dependency-free; optional integrations extend it without becoming mandatory dependencies.

## Install

```bash
npm install @useful-libs/storage
pnpm add @useful-libs/storage
```

## Usage

```ts
import { createStorage } from '@useful-libs/storage'

const storage = createStorage({ version: 2 })
await storage.set('theme', 'dark')
await storage.get('theme') // 'dark'

// Scoped entry with default
const counter = storage.define('counter', { default: 0 })
await counter.update(n => n + 1)
```

Validation uses [Standard Schema](https://standardschema.dev/) (`StandardSchemaV1`, native in Zod v4, Valibot, ArkType) — no validator dependency in core:

```ts
const storage = createStorage({ schemas: { user: UserSchema } })
await storage.set('user', user) // throws on invalid data
```

## API

| Export | Signature | Description |
|---|---|---|
| `createStorage` | `(options?: CreateStorageOptions) => Storage` | Instance with optional adapter, serializer, schemas, version, migrations. |
| `memoryAdapter` | `() => StorageAdapter` | Map-backed adapter (fresh store per call; share the instance to share data). |
| `localStorageAdapter` | `() => StorageAdapter` | Persistent browser adapter (throws when unavailable). |
| `sessionStorageAdapter` | `() => StorageAdapter` | Per-tab browser adapter (throws when unavailable). |
| `indexedDBAdapter` | `(options?: { db?, store? }) => StorageAdapter` | Async browser adapter, opens one connection per instance. |
| `jsonSerializer` | `Serializer` | Default JSON codec. |
| `Storage` | interface | `get` / `set` / `remove` / `define` (all async). |
| `StorageEntry` / `DefinedStorageEntry` | interfaces | Scoped `{ get, set, remove, update }` handle (default-aware overloads). |
| `StorageAdapter` / `Serializer` | interfaces | Backend and codec contracts. |
| `StandardSchema` / `StorageSchemas` | types | Validator shape and per-key map. |
| `StorageMigrations` / `CreateStorageOptions` / `DefineOptions` | types | Migration map and option bags. |

Values persist as `{ v, data }` envelopes only when `version` is configured; reads migrate stale data forward (ascending, missing versions pass through) and persist the result. Validation runs on both write and read.

## Architecture

The package separates storage concerns so each piece can evolve independently:

- **Core** (`createStorage`, entries, serializers, versions, migrations, validation) defines how the storage API behaves. It has no runtime dependencies.
- **Adapters** define where data is stored: memory, Web Storage, IndexedDB, or a custom provider.
- **Serializers** define how values are converted to and from strings.
- **Schemas** define whether a value has the correct structure.
- **Integrations** connect optional schema libraries through subpaths without coupling them to the core.

```text
@useful-libs/storage
├── Core
│   ├── createStorage
│   ├── defined entries
│   ├── serializers
│   ├── versions & migrations
│   └── Standard Schema validation
├── Adapters
│   ├── memory
│   ├── localStorage
│   ├── sessionStorage
│   └── indexedDB
└── Integrations
    ├── zod
    ├── valibot
    └── arktype
```

The storage backend does not dictate the API: the same `createStorage()` instance works over any adapter.

## Adapters

A `StorageAdapter` is a raw string key-value backend:

```ts
interface StorageAdapter {
  get(key: string): Promise<string | null>
  set(key: string, value: string): Promise<void>
  remove(key: string): Promise<void>
}
```

Built-in adapters:

- `memoryAdapter()` — isolated in-memory map per call. Share one instance to share data between storage instances.
- `localStorageAdapter()` — persistent browser storage, synchronous under the hood and wrapped as async.
- `sessionStorageAdapter()` — per-tab browser storage.
- `indexedDBAdapter({ db?, store? })` — async browser storage for larger persistence, opening one connection per adapter instance.

```ts
import { createStorage, memoryAdapter } from '@useful-libs/storage'

const adapter = memoryAdapter()
const a = createStorage({ adapter })
const b = createStorage({ adapter })

await a.set('key', 'shared')
await b.get('key') // 'shared'
```

## Custom adapters

`StorageAdapter` is the public contract for backend plugins. Any service that can read, write and delete a string by key can be used as an adapter — including remote services such as Cloudflare KV, Firebase or Supabase. Serialization, Standard Schema validation, versioning, migrations and `define()` entries work on top of every adapter automatically.

```ts
import { createStorage, type StorageAdapter } from '@useful-libs/storage'

function kvAdapter(
  client: {
    get(key: string): Promise<string | null>
    put(key: string, value: string): Promise<void>
    delete(key: string): Promise<void>
  },
  namespace: string = 'app',
): StorageAdapter {
  const scoped = (key: string) => `${namespace}:${key}`

  return {
    get: key => client.get(scoped(key)),
    set: (key, value) => client.put(scoped(key), value),
    remove: key => client.delete(scoped(key)),
  }
}

const storage = createStorage({
  adapter: kvAdapter(kv),
  version: 2,
})
```

Adapters own provider-specific concerns such as key namespacing, authentication and native TTL options. Note that `entry.update()` is a read-modify-write operation, so remote adapters with concurrent writers should handle conflicts at the provider level if atomic updates are required.

## Serializers and schemas

Serialization and validation are separate concerns:

- **Serializer**: converts values between their in-memory shape and the stored string representation.
- **Schema**: checks that a value has the expected structure after deserialization and before writing.

```text
Read:   raw string → deserialize → detect version → migrate → validate → typed value
Write:  validate → wrap envelope (when versioned) → serialize → adapter
```

`jsonSerializer` is the default codec. Any object implementing `Serializer` can be supplied instead:

```ts
import { createStorage, type Serializer } from '@useful-libs/storage'

const prefixedSerializer: Serializer = {
  serialize: value => `X:${JSON.stringify(value)}`,
  deserialize: raw => JSON.parse(raw.slice(2)),
}

const storage = createStorage({ serializer: prefixedSerializer })
```

### Schemas per key

Associate schemas with individual keys through the `schemas` option. Validation is opt-in and runs on both `set()` and `get()`:

```ts
import { createStorage } from '@useful-libs/storage'
import { z } from '@useful-libs/storage/zod'

const UserSchema = z.object({
  id: z.string(),
  name: z.string(),
  theme: z.enum(['light', 'dark', 'system']),
})

const storage = createStorage({
  schemas: {
    user: UserSchema,
    preferences: PreferencesSchema,
  },
})

await storage.set('user', { id: '1', name: 'Ada', theme: 'dark' })
await storage.get('user') // { id: '1', name: 'Ada', theme: 'dark' }
```

For typed access, use the generic on `get<T>()` or define a scoped entry whose type is inferred from its schema/default.

## Defined entries

`storage.define()` binds a key permanently to its schema and/or default value, giving a scoped handle that reduces the chance of using the wrong value for a key:

```ts
const storage = createStorage()

const user = storage.define('user', {
  schema: UserSchema,
  default: {
    id: '',
    name: '',
    theme: 'system',
  },
})

await user.get()
await user.set({ id: '123', name: 'Ada', theme: 'dark' })
await user.remove()
await user.update(current => ({ ...current, name: 'Grace' }))
```

Entries are lazy views over the same storage instance: `user.set()` and `storage.set('user', ...)` read and write the same key. An entry-level `schema` overrides the instance `schemas` map for that key.

## Versions and migrations

When `version` is configured, values are stored in a `{ v, data }` envelope. Reads detect stale versions, run migrations in ascending order for each missing version, validate the result, and persist the migrated value so migrations only run once.

```ts
const storage = createStorage({
  version: 3,
  schemas: {
    user: UserSchema,
  },
  migrations: {
    2: migrateV2,
    3: migrateV3,
  },
})
```

Each migration receives the data at the previous version and returns the data for its target version. Missing migration entries pass through unchanged. Data stored without an envelope is treated as version `0`.

## Integrations

Subpaths re-export validators with native Standard Schema support — install the corresponding schema library (an optional peer dependency) and use its schemas directly in `schemas`/`define`:

```ts
import { z } from '@useful-libs/storage/zod'
import { v } from '@useful-libs/storage/valibot'
import { type } from '@useful-libs/storage/arktype'
```

The core only consumes the minimal `StandardSchema` shape (`~standard.validate`), so schema libraries without native Standard Schema support can be adapted with a thin wrapper. The core package remains independent from Zod, Valibot, ArkType and any other validation library.

## Design principles

- **Small core** — as few runtime dependencies as possible.
- **Type-safe** — keys and values stay strongly typed.
- **Optional validation** — schema validation is opt-in.
- **Pluggable adapters** — the backend does not dictate the API.
- **Pluggable serializers** — serialization is independent from validation.
- **Versioned data** — stored data can evolve safely.
- **Migrations** — older stored data can be transformed into newer versions.
- **Optional integrations** — schema libraries are never mandatory dependencies.

> **Core functionality should remain small and dependency-free. Integrations should extend the core without becoming mandatory dependencies.**

## License

MIT
