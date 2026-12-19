/** Tags dropped when `sanitize` is enabled. */
export const HARD_BLOCKED = ['script', 'style', 'iframe', 'object', 'embed', 'noscript']

/** HTML void elements rendered without a closing tag. */
export const VOID_ELEMENTS = new Set([
  'area',
  'base',
  'br',
  'col',
  'embed',
  'hr',
  'img',
  'input',
  'link',
  'meta',
  'param',
  'source',
  'track',
  'wbr',
])

/** Valid HTML attribute name pattern. */
export const VALID_ATTR = /^[a-zA-Z_:][-a-zA-Z0-9_:.]*$/

/** Collapses runs of whitespace into a single space. */
export const COLLAPSE_WS = /\s+/g

/** Three-letter month names (JAN-DEC) for cron fields. */
export const MONTH_NAMES = [
  'JAN',
  'FEB',
  'MAR',
  'APR',
  'MAY',
  'JUN',
  'JUL',
  'AUG',
  'SEP',
  'OCT',
  'NOV',
  'DEC',
]

/** Three-letter day names (SUN-SAT) for cron fields. */
export const DAY_NAMES = ['SUN', 'MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT']
