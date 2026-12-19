import { expandCronField } from '../index.js'
import { ordinal } from './ordinal.js'

/**
 * Describes a day-of-month cron field in English (empty when `'*'`).
 * @param expr - Day-of-month field expression.
 * @returns Human-readable fragment, or `''` when unrestricted.
 */
export function describeDom(expr: string): string {
  if (expr === '*') return ''
  const values = expandCronField(expr, 1, 31)
  if (expr.includes('/')) {
    const [, step] = expr.split('/')
    return `on day ${step} of the month`
  }
  if (values.length === 1) return `on the ${ordinal(values[0])} of the month`
  return `on days ${values.map(ordinal).join(', ')} of the month`
}
