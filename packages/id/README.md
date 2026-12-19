# @useful-libs/id

ID generators: sequential counters, crypto-random IDs, UUID v4/v7, monotonic ULIDs and MongoDB-style ObjectIds. Zero dependencies — browser and Node.js (≥ 20), backed by `node:crypto` and the Web Crypto API.

## Install

```bash
npm install @useful-libs/id
pnpm add @useful-libs/id
```

## Usage

```ts
import { generateId, randomId, uuid, uuid7, ulid, objectId } from '@useful-libs/id'

// Sequential counter
const next = generateId({ prefix: 'usr_', pad: 4 })
next() // 'usr_0000'
next() // 'usr_0001'

randomId() // 'V1StGXR8_Z5jdHi6B-myT' (21 URL-safe chars)
uuid() // '9f8c8d22-3a1e-4b8a-9c3d-1f2e3d4c5b6a'
uuid7() // '01925f6b-8c3d-7a12-9b4e-5f60718293a4' (timestamp first → sorts chronologically)
ulid() // '01ARZ3NDEKTSV4RRFFQ69G5FAV' (sorts chronologically as a string)
objectId() // '66f1c0a4b5d8e3f7a1c2d904' (24 hex chars)
```

## API

### `generateId(options?: GenerateOptions): () => string`

Returns a function producing the next id of an independent sequence.

| Option | Type | Default | Description |
|---|---|---|---|
| `prefix` | `string` | `''` | Literal prefix prepended to every id. |
| `start` | `number` | `0` | First value of the sequence (integer). |
| `pad` | `number` | `0` | Minimum width, zero-padded on the left (non-negative integer). |
| `step` | `number` | `1` | Increment after each id — negative counts down (integer). |
| `radix` | `number` | `10` | Radix used to encode the counter, 2–36 (`36` → compact `a`…`z` ids). |

```ts
const hex = generateId({ prefix: 'evt_', radix: 16, pad: 2, start: 10 })
hex() // 'evt_0a'
hex() // 'evt_0b'

const down = generateId({ start: 3, step: -1 })
down() // '3'
down() // '2'
```

Throws `RangeError` for an out-of-range `radix` or non-integer `start`/`step`/`pad`.

### `randomId(size?: number, alphabet?: string): string`

Cryptographically random id drawn from `alphabet` with `crypto.getRandomValues`. Bytes that would bias the modulo are discarded, so every character is equally likely.

| Param | Type | Default | Description |
|---|---|---|---|
| `size` | `number` | `21` | Length of the id (positive integer). |
| `alphabet` | `string` | `A-Za-z0-9_-` | Characters to draw from (2–256 chars). |

```ts
randomId(8) // 'kA3fZq1p'
randomId(6, 'abc') // 'cbabca'
```

### `uuid(): string`

RFC 9562 version 4 UUID, lowercase: `3f1d7b0a-6c92-4e51-8f77-2ab4c6e90d13`.

### `uuid7(): string`

RFC 9562 version 7 UUID, lowercase: a 48-bit unix timestamp in milliseconds + random data, so ids sort chronologically as plain strings.

Monotonic, like `ulid()`: within the same millisecond — and across clock rollbacks — the 74-bit random field is incremented instead of re-rolled.

```ts
const a = uuid7()
const b = uuid7()
b > a // true, always

// The first 12 hex chars (minus the hyphen) are the creation time in ms:
new Date(parseInt(a.slice(0, 8) + a.slice(9, 13), 16)) // Date valid
```

### `isUuid(value: unknown): value is string`

`true` for canonical UUIDs (RFC 9562 versions 1–8, RFC variant `8|9|a|b`).

### `ulid(): string`

Monotonic [ULID](https://github.com/ulid/spec): 26 Crockford base32 characters — 48-bit timestamp + 80 random bits — so ids sort chronologically as plain strings. Ids created in the same millisecond (or while the clock rolls back) keep increasing by incrementing the random part instead of re-rolling it.

```ts
const a = ulid()
const b = ulid()
b > a // true, always
```

### `isUlid(value: unknown): value is string`

`true` for canonical 26-char uppercase ULIDs (Crockford excludes `I`, `L`, `O`, `U`).

### `parseUlid(value: string): Date`

Decodes the creation timestamp embedded in the first 10 characters (millisecond precision). Throws `TypeError` on invalid input.

### `objectId(): string`

MongoDB-style ObjectId: 24 lowercase hex characters — 4-byte timestamp (seconds) + 5 random bytes + 3-byte counter.

### `isObjectId(value: unknown): value is string`

`true` for lowercase 24-hex ObjectIds.

### `parseObjectId(value: string): Date`

Decodes the embedded creation time (second precision). Throws `TypeError` on invalid input.

## Notes

- Randomness comes from `node:crypto` in Node.js (looked up synchronously with `process.getBuiltinModule`, so browser bundles never pull the builtin; Web Crypto is the fallback for Node < 22.3) and from the global Web Crypto API in browsers/workers. A clear error is thrown when no CSPRNG is available.
- `ulid()` and `uuid7()` keep their monotonic state at module level, so ids stay ordered across your whole process. Create ids in creation order; for lexicographic sorting by time, prefer ULIDs or UUIDv7 over counters.

## License

MIT
