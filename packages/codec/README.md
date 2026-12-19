# @useful-libs/codec

Zero-dependency serialization, Base64/Base64URL, compression and URL-safe packing primitives.

`pack()` composes them into one compact string for URLs, share links and lightweight state transport.
Base64URL is not encryption, and compressed data is not trustworthy: validate untrusted input.

```text
pack:   value → JSON → UTF-8 → deflate-raw → Base64URL (no padding)
unpack: Base64URL → deflate-raw decode → UTF-8 → JSON → value
```

## Install

```bash
npm install @useful-libs/codec
pnpm add @useful-libs/codec
yarn add @useful-libs/codec
bun add @useful-libs/codec
```

## Usage

```ts
import { pack, unpack } from '@useful-libs/codec'

const state = { theme: 'dark', language: 'es' }

const encoded = await pack(state)
// 'eJyrVkrLz1eyUlAqSy0qzszPU7JSMjQwMFDSUUrOz0lNzQMA...'

const decoded = await unpack<typeof state>(encoded)
// { theme: 'dark', language: 'es' }
```

`unpack<T>()` is a compile-time assertion, not runtime validation. Validate untrusted data with a schema when its shape matters.

## API

### `pack<T>(value, options?): Promise<string>`

Pipeline: `JSON → UTF-8 → compression → Base64URL without padding`.

| Option           | Type                | Default | Description                       |
| ---------------- | ------------------- | ------: | --------------------------------- |
| `compression`    | `CompressionFormat` |   `'deflate-raw'` | Compression algorithm. |
| `maxInputBytes`  | `number`            | 1 MiB   | Serialized JSON limit.            |
| `maxOutputBytes` | `number`            | 2 MiB   | Compressed output limit.          |

### `unpack<T>(encoded, options?): Promise<T>`

| Option           | Type                | Default | Description                            |
| ---------------- | ------------------- | ------: | -------------------------------------- |
| `compression`    | `CompressionFormat` |   `'deflate-raw'` | Must match the format used by `pack()`. |
| `maxInputBytes`  | `number`            | 2 MiB   | Decoded compressed-input limit.        |
| `maxOutputBytes` | `number`            | 8 MiB   | Decompressed JSON limit.               |

Both accept any non-negative integer for the limits. Violations throw `PayloadTooLargeError`.

### Lower-level helpers

```ts
import {
  compress,
  decompress,
  encodeBase64,
  encodeBase64Url,
  decodeBase64,
  decodeBase64Url,
  deserializeJson,
  serializeJson,
  supportsCompressionFormat,
} from '@useful-libs/codec'

encodeBase64(new Uint8Array([0x66, 0x6f, 0x6f])) // 'Zm9v'
decodeBase64('Zm9v') // Uint8Array [0x66, 0x6f, 0x6f]

encodeBase64Url(new Uint8Array([0xfb, 0xff])) // '-_8' (no padding)
encodeBase64Url(bytes, { omitPadding: false }) // padded
decodeBase64Url('-_8') // accepts padded or unpadded input

serializeJson({ theme: 'dark' }) // UTF-8 JSON bytes
deserializeJson(bytes) // parsed value (strict UTF-8)

await compress(bytes) // deflate-raw by default
await decompress(bytes, 'gzip', { maxOutputBytes: 1024 })
supportsCompressionFormat('deflate-raw') // true when the runtime accepts it
```

- `encodeBase64` always pads; `decodeBase64` accepts padded and unpadded standard Base64.
- `encodeBase64Url` omits padding by default; `decodeBase64Url` accepts both forms.
- Decoders reject invalid characters, whitespace, URL/standard alphabet mixing and impossible lengths instead of repairing input.
- `serializeJson` throws `SerializationError` for `undefined`, functions, symbols, `BigInt` and circular references at the top level.
- `deserializeJson` uses a fatal UTF-8 decoder, so malformed bytes are rejected.

### Compression

`CompressionFormat` is `'deflate-raw' | 'deflate' | 'gzip'`. Formats are never substituted: if the runtime rejects the requested format, `CompressionUnsupportedError` is thrown.

`decompress(bytes, format, { maxOutputBytes })` enforces the limit while reading chunks, cancels the stream on violation and never returns partial output.

### Wire format

`pack()` emits an unprefixed Base64URL string. The payload does **not** identify its compression algorithm or a version. This keeps links short but means:

- `unpack()` must be given the same `compression` used by `pack()` (the default `deflate-raw` when omitted).
- A future major version may introduce a versioned envelope (`<version>.<compression-id>.<payload>`); consumers should treat packed strings as opaque until then.

If you need long-lived, externally shared links with algorithm negotiation, wrap `pack()` output in your own versioned envelope.

## Errors

All errors extend `CodecError` and preserve the original failure through `cause`.

| Class                           | When                                                        |
| ------------------------------- | ----------------------------------------------------------- |
| `CodecError`                    | Base class and invalid options.                             |
| `CompressionUnsupportedError`   | Missing `CompressionStream`/`DecompressionStream` or format. |
| `CompressionError`              | Compression/decompression failed, including malformed input. |
| `EncodingError`                 | Invalid Base64 or Base64URL.                                |
| `SerializationError`            | JSON or UTF-8 serialization/deserialization failed.         |
| `PayloadTooLargeError`          | A configured input/output limit was exceeded.               |

```ts
import { PayloadTooLargeError, unpack } from '@useful-libs/codec'

try {
  await unpack(untrusted, { maxOutputBytes: 64 * 1024 })
} catch (error) {
  if (error instanceof PayloadTooLargeError) {
    // Reject oversized input.
  }
}
```

## Security notes

- Packed strings are untrusted input. Limits are enforced on encoded input, compressed input and decompressed output.
- `unpack()` only decodes Base64URL, decompresses and calls `JSON.parse`. It never evaluates code.
- Successful decoding proves syntax, not authenticity. Use a cryptographic signature or authenticated encryption layer if tamper detection is required.
- Compression can amplify small inputs into large outputs; keep `maxOutputBytes` bounded for user-controlled data.

## Runtime support

The package has no runtime dependencies and reads no globals during module evaluation, so importing it is safe in Node.js, SSR and build tools.

The low-level Base64, Base64URL and JSON helpers only need `TextEncoder`/`TextDecoder`. `compress()`, `decompress()`, `pack()` and `unpack()` also need the Web Compression Streams API (`CompressionStream`, `DecompressionStream` and `ReadableStream`).

**Node.js baseline: 22.15.0.** `deflate-raw` was added to Node.js in 20.12.0/21.2.0, but Web Compression Streams became stable in 22.15.0/23.11.0. Earlier Node.js releases are not supported or tested by this package. `deflate` and `gzip` availability is checked at call time because platform support can vary.

| Runtime                    | Tested                                                   |
| -------------------------- | -------------------------------------------------------- |
| Node.js 22.15.0 (minimum)  | CI (`codec-min-node`)                                    |
| Node.js 22.x (current LTS) | CI (`verify`)                                            |
| Browsers                   | not claimed; run your own matrix                         |

Detect a format before using it:

```ts
import { supportsCompressionFormat } from '@useful-libs/codec'

if (supportsCompressionFormat('deflate-raw')) {
  const encoded = await pack(state)
} else {
  // Fall back to another transport or compression strategy.
}
```

`supportsCompressionFormat()` instantiates the platform constructor, so it returns `false` for a format the runtime does not implement. It verifies constructor support only; an actual stream can still fail and surface as `CompressionError`.

Browser support for `deflate-raw` is not universal. Availability is checked at call time, and unsupported formats produce `CompressionUnsupportedError` rather than a silent fallback. Run a browser matrix before claiming support for a specific browser version.

## License

MIT
