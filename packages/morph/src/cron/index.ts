import { DAY_NAMES } from '../const.js'
import type { Json, JsonHsToCronOptions } from '../types.js'
import { describeDom } from './libs/describeDom.js'
import { describeDow } from './libs/describeDow.js'
import { describeHour } from './libs/describeHour.js'
import { describeMinute } from './libs/describeMinute.js'
import { describeMonth } from './libs/describeMonth.js'
import { formatTime } from './libs/formatTime.js'

// ---------------------------------------------------------------------------
// Cron
// ---------------------------------------------------------------------------

/**
 * Convert a cron expression to a human-readable English description.
 *
 * Supports the standard 5-field form (minute hour day-of-month month
 * day-of-week) with `*`, lists, ranges, steps and names.
 *
 * @param cron - The cron expression, e.g. `'0 9 * * 1-5'`.
 * @returns A human-readable description.
 *
 * @example
 * ```ts
 * CRONtoJSONHS('0 9 * * 1-5') // 'At 09:00, Monday through Friday'
 * CRONtoJSONHS('*\/15 * * * *') // 'Every 15 minutes'
 * ```
 */
export function CRONtoJSONHS(cron: string): string {
  const parts = cron.trim().split(/\s+/)
  if (parts.length < 5) throw new Error(`Invalid cron expression: "${cron}"`)

  const [minute, hour, dom, month, dow] = parts

  const allStar = parts.slice(0, 5).every(p => p === '*')
  if (allStar) return 'Every minute'

  // every X minutes
  const everyMatch = cron.trim().match(/^(\*\/\d+) \* \* \* \*$/)
  if (everyMatch) {
    const n = parseInt(everyMatch[1].slice(2), 10)
    return `Every ${n} minute${n === 1 ? '' : 's'}`
  }

  const minuteValues = expandCronField(minute, 0, 59)
  const hourValues = expandCronField(hour, 0, 23)

  // single concrete time → "At HH:MM"
  if (minuteValues.length === 1 && hourValues.length === 1) {
    const time = formatTime(Number(hourValues[0]), Number(minuteValues[0]))
    const rest: Array<string> = []
    const domDesc = describeDom(dom)
    const monthDesc = describeMonth(month)
    const dowDesc = describeDow(dow)
    if (monthDesc) rest.push(monthDesc)
    if (domDesc) rest.push(domDesc)
    if (dowDesc) rest.push(dowDesc)
    return rest.length > 0 ? `At ${time}, ${rest.join(', ')}` : `At ${time}`
  }

  const when: Array<string> = []
  const minuteDesc = describeMinute(minute)
  const hourDesc = describeHour(hour)
  if (minuteDesc) when.push(minuteDesc)
  if (hourDesc) when.push(hourDesc)
  const monthDesc = describeMonth(month)
  const domDesc = describeDom(dom)
  const dowDesc = describeDow(dow)
  if (monthDesc) when.push(monthDesc)
  if (domDesc) when.push(domDesc)
  if (dowDesc) when.push(dowDesc)

  return when.join(', ')
}

/**
 * Expand a single cron field expression into a list of values.
 * @param expr - Field expression (`*`, lists, ranges, steps, names).
 * @param min - Minimum allowed value.
 * @param max - Maximum allowed value.
 * @param names - Optional month/day names mapping from `min` upward.
 * @returns Sorted expanded values within `[min, max]`.
 * @example
 * ```ts
 * expandCronField('*\/15', 0, 59) // => [0, 15, 30, 45]
 * ```
 */
export function expandCronField(
  expr: string,
  min: number,
  max: number,
  names: Array<string> = [],
): Array<number> {
  const out = new Set<number>()

  const nameToNum = (token: string): number => {
    const upper = token.toUpperCase()
    const idx = names.findIndex(n => n.toUpperCase() === upper)
    if (idx >= 0) return min + idx
    return parseInt(token, 10)
  }

  const ranges = expr.split(',')
  for (const range of ranges) {
    const stepMatch = range.match(/^(.+)\/(\d+)$/)
    const step = stepMatch ? parseInt(stepMatch[2], 10) : 1
    const base = stepMatch ? stepMatch[1] : range

    if (base === '*') {
      for (let v = min; v <= max; v += step) out.add(v)
      continue
    }

    const dash = base.split('-')
    if (dash.length === 2) {
      const a = nameToNum(dash[0].trim())
      const b = nameToNum(dash[1].trim())
      const stepSign = a > b ? 1 : step
      if (a > b) {
        // wrap around (e.g. FRI-MON)
        for (let v = a; v <= max; v += step) out.add(v)
        for (let v = min; v <= b; v += step) out.add(v)
      } else {
        for (let v = a; v <= b; v += stepSign) out.add(v)
      }
      continue
    }
    out.add(nameToNum(base.trim()))
  }

  return [...out].filter(v => v >= min && v <= max).sort((a, b) => a - b)
}

/**
 * Convert a JSON human-schedule object into a cron expression.
 *
 * Acceptable keys: `every` (minutes, or `hour`/`day`), `at` (`"HH:MM"`),
 * `on` (days of month, or day names), `month`, `minute`, `hour`.
 *
 * @param schedule - The schedule description.
 * @param options - Options.
 * @returns A cron expression.
 *
 * @example
 * ```ts
 * JSONHStoCRON({ every: 'hour', at: '09:00' }) // => '0 9 * * *'
 * JSONHStoCRON({ every: 15 })                 // => 'STRING_SLASH_15 * * * *'
 * ```
 */
export function JSONHStoCRON(
  schedule: Record<string, Json>,
  options: JsonHsToCronOptions = {},
): string {
  void options

  let minute = '*'
  let hour = '*'
  let dom = '*'
  let month = '*'
  let dow = '*'

  if (schedule.at && typeof schedule.at === 'string') {
    const [h, m] = schedule.at.split(':').map(Number)
    if (Number.isFinite(h) && Number.isFinite(m)) {
      hour = String(h)
      minute = String(m)
    }
  }

  if (schedule.minute !== undefined) minute = String(schedule.minute)
  if (schedule.hour !== undefined) hour = String(schedule.hour)

  if (schedule.on) {
    const on = schedule.on
    if (Array.isArray(on)) {
      const all = on as Array<string>
      const dayNums = all
        .map(d => {
          const n = Number(d)
          if (!Number.isNaN(n)) return Math.max(0, Math.min(6, n))
          const idx = DAY_NAMES.findIndex(x => x.toLowerCase() === String(d).toLowerCase())
          return idx >= 0 ? idx : -1
        })
        .filter(x => x >= 0)
      if (dayNums.length > 0 && dayNums.every(d => d >= 0)) {
        if (dayNums.length === 1 && dayNums[0] < 7) dow = String(dayNums[0])
        else dow = dayNums.join(',')
      }
    } else if (typeof on === 'number') {
      dom = String(on)
      dow = '*'
    } else if (typeof on === 'string') {
      const n = Number(on)
      if (!Number.isNaN(n)) dom = String(n)
      else {
        const idx = DAY_NAMES.findIndex(x => x.toLowerCase() === on.toLowerCase())
        if (idx >= 0) dow = String(idx)
      }
    }
  }

  if (schedule.month !== undefined) month = String(schedule.month)

  if (schedule.every !== undefined) {
    const every = schedule.every
    if (every === 'minute') {
      return `* * * * *`
    }
    if (every === 'hour') {
      // an explicit "at" already set the hour/minute; otherwise run at minute 0
      if (!schedule.at) minute = '0'
      return [minute, hour, dom, month, dow].join(' ')
    }
    if (every === 'day') {
      if (!schedule.at) minute = '0'
      return [minute, hour, dom, month, dow].join(' ')
    }
    if (typeof every === 'number') {
      minute = `*/${every}`
    }
  }

  return [minute, hour, dom, month, dow].join(' ')
}
