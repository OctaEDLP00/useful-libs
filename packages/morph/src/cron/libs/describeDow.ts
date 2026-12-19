import { DAY_NAMES } from '../../const.js'
import { expandCronField } from '../index.js'

/**
 * Describes a day-of-week cron field in English (empty when `'*'`).
 * @param expr - Day-of-week field expression.
 * @returns Human-readable fragment, or `''` when unrestricted.
 */
export function describeDow(expr: string): string {
  if (expr === '*') return ''
  const values = expandCronField(expr, 0, 6, DAY_NAMES)
  if (values.length === 1) return `every ${DAY_NAMES[values[0]].toLowerCase()}`
  // 1-5 == monday-friday
  if (values.length === 5) {
    const isWeekdays = values.every(v => v >= 1 && v <= 5)
    if (isWeekdays) return 'Monday through Friday'
  }
  return `on ${values.map(v => DAY_NAMES[v].toLowerCase()).join(', ')}`
}
