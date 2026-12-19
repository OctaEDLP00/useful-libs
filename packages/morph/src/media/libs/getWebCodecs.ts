/**
 * Reads WebCodecs constructors from `globalThis` when available.
 * @returns Available `AudioDecoder`/`VideoDecoder`/`AudioEncoder`/`VideoEncoder` ctors.
 */
export function getWebCodecs(): {
  AudioDecoder?: unknown
  VideoDecoder?: unknown
  AudioEncoder?: unknown
  VideoEncoder?: unknown
} {
  const g = globalThis as unknown as Record<string, unknown>
  return {
    AudioDecoder: g.AudioDecoder,
    VideoDecoder: g.VideoDecoder,
    AudioEncoder: g.AudioEncoder,
    VideoEncoder: g.VideoEncoder,
  }
}
