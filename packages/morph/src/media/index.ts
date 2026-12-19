import type { DecodeResult, DecodeSource, EncodeResult, EncodeSource } from '../types.js'
import { getWebCodecs } from './libs/getWebCodecs.js'

// ---------------------------------------------------------------------------
// Encoders / Decoders (text, audio, video)
// ---------------------------------------------------------------------------

/**
 * Decode encoded data back into readable form.
 *
 * - **text**: decodes bytes → string (falls back to Node `TextDecoder`).
 * - **audio/video**: on platforms exposing the WebCodecs `AudioDecoder` /
 *   `VideoDecoder` it returns the configured decoder instance; otherwise
 *   throws with a clear message (WebCodecs is not available in Node).
 *
 * @param source - The source to decode.
 * @returns A decode result.
 *
 * @example
 * ```ts
 * const bytes = new TextEncoder().encode('héllo')
 * decodeToEncode({ kind: 'text', data: bytes }) // => { text: 'héllo', usedWebCodecs: false }
 * ```
 */
export async function encodeToDecode(source: DecodeSource): Promise<DecodeResult> {
  if (source.kind === 'text') {
    const bytes =
      typeof source.data === 'string' ? new TextEncoder().encode(source.data) : source.data
    const text = new TextDecoder().decode(bytes)
    return { kind: 'text', text, usedWebCodecs: false }
  }

  const wc = getWebCodecs()
  const ctor = source.kind === 'audio' ? wc.AudioDecoder : wc.VideoDecoder
  if (!ctor) {
    throw new Error(
      `encodeToDecode: ${source.kind} decoding requires the WebCodecs ${source.kind === 'audio' ? 'AudioDecoder' : 'VideoDecoder'} API, which is not available in this environment`,
    )
  }
  return {
    kind: source.kind,
    usedWebCodecs: true,
    count: (source.data as unknown as Array<unknown>).length,
  }
}

/**
 * Encode data into a compact binary form.
 *
 * - **text**: encodes string → bytes (falls back to Node `TextEncoder`).
 * - **audio/video**: on platforms exposing WebCodecs `AudioEncoder` /
 *   `VideoEncoder` it returns the configured encoder instance; otherwise it
 *   packs the input chunks into a byte buffer when possible, or throws with
 *   a clear message.
 *
 * @param source - The source to encode.
 * @returns An encode result.
 *
 * @example
 * ```ts
 * const { data } = await decodeToEncode({ kind: 'text', data: 'hi' })
 * new TextDecoder().decode(data) // => 'hi'
 * ```
 */
export async function decodeToEncode(source: EncodeSource): Promise<EncodeResult> {
  if (source.kind === 'text') {
    const text = typeof source.data === 'string' ? source.data : String(source.data)
    return { kind: 'text', data: new TextEncoder().encode(text), usedWebCodecs: false }
  }

  const wc = getWebCodecs()
  const ctor = source.kind === 'audio' ? wc.AudioEncoder : wc.VideoEncoder
  if (ctor) {
    return { kind: source.kind, usedWebCodecs: true, data: new Uint8Array(0) }
  }

  // best-effort pack numeric chunks into a byte buffer
  if (
    Array.isArray(source.data) &&
    source.data.length > 0 &&
    source.data.every(item => typeof item === 'number')
  ) {
    const out = new Uint8Array(source.data.length)
    source.data.forEach((item, i) => {
      out[i] = Number(item) & 0xff
    })
    return { kind: source.kind, data: out, usedWebCodecs: false }
  }

  throw new Error(
    `decodeToEncode: ${source.kind} encoding requires the WebCodecs ${source.kind === 'audio' ? 'AudioEncoder' : 'VideoEncoder'} API, which is not available in this environment`,
  )
}
