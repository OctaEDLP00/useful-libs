import { MONTH_NAMES } from '../../const.js'
import { expandCronField } from '../index.js'

/**
 * Describes a month cron field in English (empty when `'*'`).
 * @param expr - Month field expression.
 * @returns Human-readable fragment, or `''` when unrestricted.
 */
export function describeMonth(expr: string): string {
  if (expr === '*') return ''
  const values = expandCronField(expr, 1, 12, MONTH_NAMES)
  if (values.length === 1) return `in ${MONTH_NAMES[values[0] - 1].toLowerCase()}`
  return `in ${values.map(v => MONTH_NAMES[v - 1].toLowerCase()).join(', ')}`
}
