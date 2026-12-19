import type { Json } from '../../types.js'

/**
 * Parses a flow value (`[...]`/`{...}`) as JSON with YAML-ish key quoting.
 * @param value - Flow string.
 * @returns Parsed JSON value.
 */
export function parseFlow(value: string): Json {
  const jsonLike = value
    .replace(/([{,]\s*)([A-Za-z_][\w.-]*)(\s*:)/g, '$1"$2"$3')
    .replace(/'([^']*)'/g, '"$1"')
  return JSON.parse(jsonLike)
}
