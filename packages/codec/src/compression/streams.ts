import { CompressionUnsupportedError, PayloadTooLargeError } from '../errors.js'
import { assertCompressionFormat } from './types.js'
import type { CompressionFormat } from './types.js'

/** Constructor shape accepted from `globalThis`, with a widened format string. */
type StreamConstructor<TStream> = new (format: string) => TStream

/**
 * Readable/writable pair producing bytes.
 *
 * DOM typings describe `CompressionStream.writable` as `WritableStream<BufferSource>`,
 * while `pipeThrough` expects the stream's own chunk type. The runtime accepts
 * byte chunks, so this cast isolates the typings mismatch.
 */
type ByteTransform = ReadableWritablePair<Uint8Array, Uint8Array>

/** Casts a platform compression stream to a byte transform. */
function toByteTransform(stream: CompressionStream | DecompressionStream): ByteTransform {
  return stream as unknown as ByteTransform
}

/** Returns `globalThis.CompressionStream` when available. */
function getCompressionStreamConstructor(): StreamConstructor<CompressionStream> | undefined {
  const constructor = (globalThis as { CompressionStream?: StreamConstructor<CompressionStream> })
    .CompressionStream
  return typeof constructor === 'function' ? constructor : undefined
}

/** Returns `globalThis.DecompressionStream` when available. */
function getDecompressionStreamConstructor(): StreamConstructor<DecompressionStream> | undefined {
  const constructor = (
    globalThis as { DecompressionStream?: StreamConstructor<DecompressionStream> }
  ).DecompressionStream
  return typeof constructor === 'function' ? constructor : undefined
}

/**
 * Checks whether the runtime accepts a compression format.
 *
 * The mere presence of `CompressionStream` does not imply support for every
 * format: instantiate the constructor because it throws when the format is
 * unavailable. This only verifies constructor support; an actual stream can
 * still fail later and those errors surface as {@link CompressionError}.
 *
 * @param format - `deflate-raw`, `deflate` or `gzip`.
 * @returns `true` when the runtime accepts the format.
 * @throws {CompressionUnsupportedError} For unknown format names.
 * @example
 * ```ts
 * if (supportsCompressionFormat('deflate-raw')) {
 *   const encoded = await pack(value)
 * }
 * ```
 */
function supportsCompressionFormat(format: CompressionFormat): boolean {
  assertCompressionFormat(format)

  const Constructor = getCompressionStreamConstructor()
  if (!Constructor) return false

  try {
    // Capability probing only: the instance is discarded immediately.
    void new Constructor(format)
    return true
  } catch {
    return false
  }
}

/** Wraps a byte array in a single-chunk `ReadableStream` without `Blob`. */
function createByteStream(bytes: Uint8Array): ReadableStream<Uint8Array> {
  if (typeof ReadableStream === 'undefined') {
    throw new CompressionUnsupportedError('ReadableStream is not available in this environment')
  }

  return new ReadableStream<Uint8Array>({
    start(controller) {
      if (bytes.byteLength > 0) controller.enqueue(bytes)
      controller.close()
    },
  })
}

/** Concatenates chunks into one buffer. */
function concatBytes(chunks: readonly Uint8Array[], total: number): Uint8Array {
  if (chunks.length === 1) return chunks[0]

  const output = new Uint8Array(total)
  let offset = 0

  for (const chunk of chunks) {
    output.set(chunk, offset)
    offset += chunk.byteLength
  }

  return output
}

/** Cancels a reader, ignoring cancellation failures. */
async function cancelReader(reader: ReadableStreamDefaultReader<Uint8Array>): Promise<void> {
  try {
    await reader.cancel()
  } catch {
    // The original limit error is more useful than a cancellation failure.
  }
}

/**
 * Reads a stream fully, enforcing a byte limit while chunks arrive.
 *
 * @param stream - Stream to consume.
 * @param maxOutputBytes - Maximum accepted output size.
 * @throws {PayloadTooLargeError} As soon as the limit is exceeded.
 */
async function readStream(
  stream: ReadableStream<Uint8Array>,
  maxOutputBytes?: number,
): Promise<Uint8Array> {
  const reader = stream.getReader()
  const chunks: Array<Uint8Array> = []
  let total = 0

  try {
    for (;;) {
      const { done, value } = await reader.read()
      if (done) break
      if (!value) continue

      total += value.byteLength

      if (maxOutputBytes !== undefined && total > maxOutputBytes) {
        await cancelReader(reader)
        throw new PayloadTooLargeError(
          `Output exceeds the configured limit of ${maxOutputBytes} bytes`,
        )
      }

      chunks.push(value)
    }
  } finally {
    try {
      reader.releaseLock()
    } catch {
      // Ignore release failures after an abort.
    }
  }

  return concatBytes(chunks, total)
}

export {
  getCompressionStreamConstructor,
  getDecompressionStreamConstructor,
  supportsCompressionFormat,
  createByteStream,
  concatBytes,
  readStream,
  toByteTransform,
}
export type { ByteTransform, StreamConstructor }
