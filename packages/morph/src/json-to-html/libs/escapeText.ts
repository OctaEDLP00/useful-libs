/**
 * Escapes text content (`&`, `<`, `>`) for safe HTML output.
 * @param value - Raw text.
 * @returns Escaped text.
 */
export function escapeText(value: string): string {
  return value.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
}
