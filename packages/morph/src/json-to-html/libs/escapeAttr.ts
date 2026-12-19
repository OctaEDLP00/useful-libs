/**
 * Escapes an attribute value (`&`, `"`, `<`) for safe HTML output.
 * @param value - Raw attribute value.
 * @returns Escaped value.
 */
export function escapeAttr(value: string): string {
  return value.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;')
}
