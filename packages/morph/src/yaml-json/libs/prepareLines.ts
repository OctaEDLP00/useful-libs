import type { Line } from '../../types.js'

/**
 * Splits YAML source into indent-annotated lines, dropping blanks/comments.
 * @param yaml - Raw YAML string.
 * @returns Prepared lines for block parsing.
 */
export function prepareLines(yaml: string): Array<Line> {
  return yaml
    .split(/\r?\n/)
    .map(raw => {
      const trimmed = raw.trim()
      return {
        indent: raw.length - raw.trimStart().length,
        content: trimmed,
        isComment: trimmed.startsWith('#'),
        isBlank: trimmed === '',
      }
    })
    .filter(l => !l.isBlank && !l.isComment)
}
