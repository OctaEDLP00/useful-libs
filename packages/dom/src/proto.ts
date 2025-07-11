import type { Locale, Options } from './types.d'

Date.prototype.localeDate = (
  optionsOrLocaleString?: Options | Locale,
  date?: Date
): Date => {
  let localeStr: Locale = 'en-US'
  let d: Date = new Date()

  if (
    typeof optionsOrLocaleString === 'object' &&
    optionsOrLocaleString !== null
  ) {
    const { localeString, date } = optionsOrLocaleString
    localeStr = localeString || 'en-US'
    d = date || new Date()
  } else if (typeof optionsOrLocaleString === 'string') {
    localeStr = optionsOrLocaleString
    d = date || new Date()
  }

  return new Date(d.toLocaleString(localeStr))
}

Date.prototype.format = function (formatStr: string): string {
  const year = this.getFullYear().toString()
  const month = (this.getMonth() + 1).toString().padStart(2, '0')
  const day = this.getDay().toString().padStart(2, '0')
  const seconds = this.getSeconds().toString().padStart(2, '0')
  const minutes = this.getMinutes().toString().padStart(2, '0')
  const hours = this.getHours().toString().padStart(2, '0')
  return formatStr
    .replace('YYYY', year)
    .replace('MM', month)
    .replace('DD', day)
    .replace('ss', seconds)
    .replace('mm', minutes)
    .replace('HH', hours)
}
