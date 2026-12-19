import type { SlugifyOptions } from './types.js'

/**
 * Generates a URL-friendly slug from a string.
 *
 * Normalizes unicode (accents like `é`/`ñ` become `e`/`n`), optionally
 * lowercases, then replaces runs of non-alphanumeric characters with
 * the separator (collapsing repeats and trimming the ends).
 *
 * @param text - Text to slugify.
 * @param options - Separator, casing and strictness.
 * @returns The slug (`''` when nothing alphanumeric remains).
 * @example
 * ```ts
 * slugify('Canción Española!') // 'cancion-espanola'
 * slugify('Hello World', { separator: '_' }) // 'hello_world'
 * ```
 */
export function slugify(text: string, options: SlugifyOptions = {}): string {
  const { separator = '-', lowercase = true, strict = true } = options
  let out = text.normalize('NFD').replace(/[\u0300-\u036f]/g, '')
  if (lowercase) out = out.toLowerCase()
  const pattern = strict ? /[^a-zA-Z0-9]+/g : /[^\p{L}\p{N}]+/gu
  return out.split(pattern).filter(Boolean).join(separator)
}
