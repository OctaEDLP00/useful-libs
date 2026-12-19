import { expandCronField } from '../index.js'
import { zeroPad } from './zeroPad.js'

/**
 * Describes an hour cron field in English (empty when `'*'`).
 * @param expr - Hour field expression.
 * @returns Human-readable fragment, or `''` when unrestricted.
 */
export function describeHour(expr: string): string {
  if (expr === '*') return ''
  const values = expandCronField(expr, 0, 23)
  if (values.length === 1) {
    const h = values[0]
    const ampm = h < 12 ? 'AM' : 'PM'
    const display = h % 12 === 0 ? 12 : h % 12
    return `at ${display}:${'00'} ${ampm}`
  }
  if (expr.includes('/')) {
    const [, step] = expr.split('/')
    return `every ${step} hour${step === '1' ? '' : 's'}`
  }
  if (expr.includes('-')) {
    return `from ${zeroPad(values[0])}:00 through ${zeroPad(values[values.length - 1])}:00`
  }
  return `at hours ${values.map(zeroPad).join(', ')}`
}
