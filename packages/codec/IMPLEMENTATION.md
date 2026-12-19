# @useful-libs/codec — Implementation Guide

> **Status:** Proposed implementation specification
> **Language:** TypeScript
> **Runtime dependencies:** None
> **Goal:** Reusable serialization, encoding, and compression utilities, with high-level `pack()` and `unpack()` helpers.

## 1. Purpose

`@useful-libs/codec` provides independent primitives for encoding, decoding, serialization, and compression. Its high-level API combines them to produce compact URL-safe representations of structured data.

Default pipeline:

```text
pack:   value → JSON → UTF-8 → deflate-raw → Base64URL (without padding)
unpack: Base64URL → deflate-raw → UTF-8 → JSON → value
```

The package must not imply that Base64 is encryption or that successfully decoded data is trusted.

## 2. Design principles

- TypeScript-first and zero runtime dependencies.
- SSR-safe: never access browser globals at module evaluation time.
- Runtime feature detection instead of user-agent sniffing.
- Explicit compression formats; never silently substitute one format for another.
- Typed errors with original causes preserved.
- Configurable input and output limits.
- Low-level primitives remain independently reusable.

## 3. Public API

### High-level functions

```ts
export type CompressionFormat = 'deflate-raw' | 'deflate' | 'gzip'

export interface PackOptions {
  /** Compression format. Defaults to `deflate-raw`. */
  compression?: CompressionFormat
  /** Maximum serialized input size in bytes. */
  maxInputBytes?: number
  /** Maximum compressed output size in bytes. */
  maxOutputBytes?: number
}

export interface UnpackOptions {
  /** Format used when packing. Defaults to `deflate-raw`. */
  compression?: CompressionFormat
  /** Maximum decoded compressed input size in bytes. */
  maxInputBytes?: number
  /** Maximum decompressed output size in bytes. */
  maxOutputBytes?: number
}

export function pack<T>(value: T, options?: PackOptions): Promise<string>
export function unpack<T = unknown>(encoded: string, options?: UnpackOptions): Promise<T>
```

Example:

```ts
import { pack, unpack } from '@useful-libs/codec'

const state = { theme: 'dark', language: 'es' }

const encoded = await pack(state)
const decoded = await unpack<typeof state>(encoded)
```

`unpack<T>()` is a compile-time assertion, not runtime validation. Consumers should validate untrusted data with a schema when its shape matters.

### Lower-level functions

```ts
export function encodeBase64(bytes: Uint8Array): string
export function decodeBase64(value: string): Uint8Array

export function encodeBase64Url(
  bytes: Uint8Array,
  options?: { omitPadding?: boolean }
): string

export function decodeBase64Url(value: string): Uint8Array

export function serializeJson(value: unknown): Uint8Array
export function deserializeJson<T = unknown>(bytes: Uint8Array): T

export function compress(
  bytes: Uint8Array,
  format?: CompressionFormat
): Promise<Uint8Array>

export function decompress(
  bytes: Uint8Array,
  format?: CompressionFormat,
  options?: { maxOutputBytes?: number }
): Promise<Uint8Array>
```

Naming conventions:
- `encode` / `decode`: representation changes such as Base64.
- `compress` / `decompress`: compression algorithms.
- `serialize` / `deserialize`: structured data.
- `pack` / `unpack`: the complete pipeline.

## 4. Wire format

The default representation is:

1. Serialize with `JSON.stringify()`.
2. Encode the JSON string with `TextEncoder`.
3. Compress using `deflate-raw`.
4. Encode the compressed bytes as Base64URL without padding.

`unpack()` reverses these steps.

This unversioned representation does not identify its compression algorithm. If a caller packs with `gzip`, it must unpack with `{ compression: 'gzip' }`.

For long-lived or externally shared links, decide whether to use a versioned envelope before the first stable release:

```text
<version>.<compression-id>.<base64url-payload>
```

Example: `1.r.<payload>`, where `r` = `deflate-raw`, `d` = `deflate`, and `g` = `gzip`. Do not introduce this prefix silently if compatibility with an existing unprefixed representation matters.

## 5. Compression

Use the platform APIs:

- `CompressionStream`
- `DecompressionStream`

### Runtime and format detection

The existence of `CompressionStream` does **not** guarantee support for every format. `deflate-raw` support varies by runtime, and the constructor throws `TypeError` when the requested format is unsupported.

A capability helper should instantiate the requested format:

```ts
export function supportsCompressionFormat(
  format: CompressionFormat
): boolean {
  const Stream = globalThis.CompressionStream

  if (typeof Stream === 'undefined') {
    return false
  }

  try {
    new Stream(format)
    return true
  } catch {
    return false
  }
}
```

This verifies constructor support only. Actual compression/decompression must still handle stream failures.

Requirements:

- Check API availability when the operation runs.
- Distinguish a missing API from an unsupported format.
- Never silently fall back from `deflate-raw` to `deflate` or `gzip`.
- Consume streams fully and propagate errors.
- Test each format in every supported runtime.
- If TypeScript DOM declarations lag behind runtime support, isolate compatibility casts in one internal adapter.

### Node.js compatibility

Node.js support for `deflate-raw` through Web Compression Streams is version-dependent:

- Added in Node.js **20.12.0** and **21.2.0**.
- The Web Compression Streams API was marked stable in Node.js **22.15.0** and **23.11.0**.

**Decision: Node.js 22.15.0 is the minimum supported version.** It is the first release where Web Compression Streams is stable and `deflate-raw` is available without experimental semantics. Node.js 20.12.0–21.x exposed the API while it was still changing, so this package does not promise support for those releases.

The baseline is enforced in three places:

- `engines.node` in `package.json` declares `>=22.15.0`.
- The README documents the same support matrix.
- CI runs the codec suite on Node.js 22.15.0 (the exact minimum) and on the current Node.js 22.x line.

The repository's build tooling itself requires a newer Node.js release, so the minimum-version CI job relaxes engine checks and runs the codec tests only. Test `deflate-raw`, `deflate` and `gzip` independently on every supported version.

### Format distinction

These formats are not interchangeable:

- `deflate-raw`: raw DEFLATE data, without a zlib wrapper.
- `deflate`: DEFLATE data with a zlib wrapper.
- `gzip`: DEFLATE data with a gzip wrapper.

The decoder must use the same format as the encoder. Do not guess formats unless detection is deliberately designed and tested.

### Decompression limits

Decompression can expand a small input into a very large output. Enforce `maxOutputBytes` while consuming decompressed chunks, not after buffering the entire result.

Suggested initial defaults (validate against intended use cases):

| Option | Suggested default |
| --- | ---: |
| `pack.maxInputBytes` | 1 MiB |
| `pack.maxOutputBytes` | 2 MiB |
| `unpack.maxInputBytes` | 2 MiB |
| `unpack.maxOutputBytes` | 8 MiB |

On limit violation, cancel/abort the stream where possible, release reader locks, and throw `PayloadTooLargeError`. Never return partial output.

The first release may buffer final `Uint8Array` results. Do not describe it as a fully streaming API merely because Web Streams are used internally.

## 6. Base64 and Base64URL

Base64URL replaces `+` with `-` and `/` with `_`. Padding (`=`) is optional; `pack()` omits it by default.

Requirements:

- Operate on bytes, not arbitrary JavaScript strings.
- Reject invalid characters and impossible lengths.
- Decide and document whether padded Base64URL input is accepted.
- Do not depend exclusively on `Uint8Array.prototype.toBase64()` or `Uint8Array.fromBase64()`; these methods are not universally available.
- A browser fallback may use `btoa()` / `atob()` with chunked byte-to-binary-string conversion.
- Avoid spreading large byte arrays into function calls.
- If older Node.js versions are supported, provide a Node-specific adapter using `Buffer` without adding a runtime dependency.

Use `TextEncoder` and `TextDecoder` for UTF-8. Never pass arbitrary Unicode text directly to `btoa()`. Consider `new TextDecoder('utf-8', { fatal: true })` to reject malformed UTF-8.

## 7. JSON serialization

`serializeJson(value)` must:

1. Call `JSON.stringify(value)`.
2. Verify that a string was produced.
3. Encode it with `TextEncoder`.
4. Throw `SerializationError` when serialization fails or returns `undefined`.

Standard JSON limitations apply:

- `BigInt` throws unless custom handling is supplied.
- `undefined`, functions, and symbols are omitted from objects or become `null` in arrays.
- `Date` is serialized through `toJSON()`.
- Circular references throw.
- Class instances and custom prototypes are not reconstructed by `JSON.parse()`.

Do not attempt to preserve arbitrary object identity in v1.

`deserializeJson<T>()` decodes UTF-8 and calls `JSON.parse()`. Wrap decoding/parsing failures in a typed error and preserve the original cause.

## 8. Errors

Proposed hierarchy:

```ts
export class CodecError extends Error {
  constructor(message = 'Codec operation failed', options?: ErrorOptions) {
    super(message, options)
    this.name = 'CodecError'
  }
}

export class CompressionUnsupportedError extends CodecError {
  constructor(message = 'Compression format is not supported', options?: ErrorOptions) {
    super(message, options)
    this.name = 'CompressionUnsupportedError'
  }
}

export class CompressionError extends CodecError {
  constructor(message = 'Failed to process compressed data', options?: ErrorOptions) {
    super(message, options)
    this.name = 'CompressionError'
  }
}

export class EncodingError extends CodecError {
  constructor(message = 'Failed to encode or decode data', options?: ErrorOptions) {
    super(message, options)
    this.name = 'EncodingError'
  }
}

export class SerializationError extends CodecError {
  constructor(message = 'Failed to serialize or deserialize data', options?: ErrorOptions) {
    super(message, options)
    this.name = 'SerializationError'
  }
}

export class PayloadTooLargeError extends CodecError {
  constructor(message = 'Payload exceeds the configured size limit', options?: ErrorOptions) {
    super(message, options)
    this.name = 'PayloadTooLargeError'
  }
}
```

Use `super(message, options)` to preserve `cause`. Do not manually overwrite `stack` or initialize `cause` to an empty string. Prefer `instanceof` checks or stable error codes over parsing error messages.

## 9. Security and robustness

Packed strings are untrusted input.

- Never use `eval`, `Function`, or dynamic code execution to restore values.
- `unpack()` parses JSON only.
- Enforce encoded-input, compressed-input, and decompressed-output limits.
- Reject malformed Base64URL instead of silently repairing arbitrary input.
- Successful decompression and JSON parsing prove syntax validity, not authenticity.
- Base64URL is not encryption; compression is not encryption.
- For authenticity or tamper detection, use a separately designed cryptographic signature or authenticated-encryption layer. Do not invent a custom scheme in this package.
- Do not log payload contents by default.
- Consider CPU and memory exhaustion when processing attacker-controlled input.

## 10. Runtime compatibility

The implementation may rely on these Web APIs, subject to runtime support:

| API | Purpose |
| --- | --- |
| `TextEncoder` / `TextDecoder` | UTF-8 conversion |
| `CompressionStream` | Compression |
| `DecompressionStream` | Decompression |
| `Blob` / `Blob.stream()` | Optional stream input bridge |
| `Response` | Optional stream-to-buffer bridge |
| `btoa` / `atob` | Base64 fallback |

Do not claim universal `deflate-raw` support. Document tested browser and Node.js versions. Access globals inside functions, not at module scope, so importing the package remains safe in SSR and build tools.

## 11. Suggested package structure

```text
codec/
├── src/
│   ├── base64/
│   │   ├── base64.ts
│   │   ├── base64url.ts
│   │   └── index.ts
│   ├── compression/
│   │   ├── types.ts
│   │   ├── compress.ts
│   │   ├── decompress.ts
│   │   └── index.ts
│   ├── serialization/
│   │   ├── json.ts
│   │   └── index.ts
│   ├── pack.ts
│   ├── unpack.ts
│   ├── errors.ts
│   ├── types.ts
│   └── index.ts
├── tests/
│   ├── base64.test.ts
│   ├── base64url.test.ts
│   ├── json.test.ts
│   ├── compression.test.ts
│   ├── pack.test.ts
│   ├── unpack.test.ts
│   └── errors.test.ts
├── package.json
└── tsconfig.json
```

Keep the structure proportional to the implementation. Do not create empty modules just to match this tree.

## 12. Testing strategy

Use the monorepo's existing test runner and conventions.

### Base64 / Base64URL

- Empty and arbitrary binary byte arrays (`0x00`, `0xff`).
- ASCII and Unicode after UTF-8 conversion.
- URL-safe substitutions and padding behavior.
- Invalid characters and impossible lengths.
- Large input without argument-spread failures.
- Round-trip property: `decode(encode(bytes))` equals the original bytes.

### JSON

- Objects, arrays, strings, numbers, booleans, and `null`.
- Unicode and non-Latin text.
- Top-level `undefined`, functions, symbols, and `BigInt`.
- Circular references.
- Malformed JSON and invalid UTF-8.

### Compression

- Round-trip for every supported format.
- Empty, large, and incompressible payloads.
- Missing APIs and unsupported formats.
- Malformed compressed input.
- Output-size limit, stream errors, cancellation, and reader cleanup.

### pack / unpack

- Round-trip representative JSON values and Unicode.
- Stable default compression format.
- Custom compression requires matching unpack options unless a versioned envelope is used.
- Invalid Base64URL, compressed data, UTF-8, and JSON.
- Input/output size limits.
- Error cause preservation.

### Environment

- Import with `window`, `document`, and `navigator` unavailable.
- Test every officially supported browser.
- Test each supported Node.js version, including the declared minimum.
- Test `deflate-raw` independently from `deflate` and `gzip`.

Do not assert identical compressed bytes across implementations. Assert round-trip behavior and format correctness.

## 13. Implementation phases

### Phase 1 — Foundation

- [X] Define public types, defaults, and errors.
- [X] Implement UTF-8 JSON serialization/deserialization.
- [X] Implement Base64 and Base64URL helpers.
- [X] Add encoding and JSON tests.

### Phase 2 — Compression

- [X] Detect Compression Streams support at runtime.
- [X] Implement `compress()` and `decompress()`.
- [X] Support `deflate-raw`, `deflate`, and `gzip` only when accepted by the runtime.
- [X] Enforce decompression limits while streaming.
- [X] Add compression tests.

### Phase 3 — High-level API

- [X] Implement `pack()` and `unpack()`.
- [X] Add configurable input/output limits.
- [X] Decide and document the wire format.
- [X] Add round-trip and failure-path tests.

### Phase 4 — Compatibility and release

- [X] Confirm browser and Node.js support matrix (Node.js 22.15.0+; browser support not claimed).
- [X] Verify SSR-safe imports.
- [X] Verify package exports and TypeScript declarations.
- [X] Document runtime differences and examples.
- [ ] Publish the initial release.

## 14. Acceptance criteria

- [X] `pack()` / `unpack()` round-trip supported JSON values.
- [X] Default output is URL-safe Base64 without padding.
- [X] Default compression and wire formats are documented and stable.
- [X] Base64URL does not depend exclusively on newer typed-array Base64 methods.
- [X] Unsupported compression formats produce a typed error.
- [X] No compression format is silently substituted.
- [X] Decompression limits are enforced while reading output.
- [X] Malformed input produces predictable errors with preserved causes.
- [X] Importing the package does not access browser globals.
- [X] The package has no runtime dependencies.
- [X] Tested runtimes and formats are documented.

## 15. References

- [MDN — Compression Streams API](https://developer.mozilla.org/en-US/docs/Web/API/Compression_Streams_API)
- [MDN — CompressionStream constructor](https://developer.mozilla.org/en-US/docs/Web/API/CompressionStream/CompressionStream)
- [MDN — DecompressionStream](https://developer.mozilla.org/en-US/docs/Web/API/DecompressionStream)
- [Node.js — Web Streams API](https://nodejs.org/api/webstreams.html)
- [MDN — Uint8Array.prototype.toBase64()](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Uint8Array/toBase64)
- [MDN — Uint8Array.fromBase64()](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Uint8Array/fromBase64)
- [MDN — TextEncoder](https://developer.mozilla.org/en-US/docs/Web/API/TextEncoder)
- [MDN — TextDecoder](https://developer.mozilla.org/en-US/docs/Web/API/TextDecoder)
- [RFC 4648 — Base64 and Base64URL](https://www.rfc-editor.org/rfc/rfc4648)

---

## License

[MIT](LICENSE) © useful-libs
