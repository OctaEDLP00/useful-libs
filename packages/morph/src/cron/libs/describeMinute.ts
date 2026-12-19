import { expandCronField } from '../index.js'

/**
 * Describes a minute cron field in English (empty when `'*'`).
 * @param expr - Minute field expression.
 * @returns Human-readable fragment, or `''` when unrestricted.
 */
export function describeMinute(expr: string): string {
  if (expr === '*') return ''
  if (expr.startsWith('*/')) return `every ${expr.slice(2)} minutes`
  const values = expandCronField(expr, 0, 59)
  if (values.length === 1) return `at minute ${values[0]}`
  if (expr.includes('/')) {
    const [, step] = expr.split('/')
    if (expr.startsWith('*/')) return `every ${step} minutes`
    return `every ${step} minute${step === '1' ? '' : 's'} from minute ${values[0]}`
  }
  if (expr.includes('-')) {
    return `from minute ${values[0]} through ${values[values.length - 1]}`
  }
  return `at minutes ${values.join(', ')}`
}
