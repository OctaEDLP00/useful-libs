/** Extended Date class with locale-aware formatting and custom string format support. */
class NewDate extends Date implements NewDateImpl {
  /** The wrapped date value passed to the constructor. */
  readonly value: Date

  /**
   * Wraps the given date.
   *
   * @param date - Date to wrap.
   */
  constructor(date: Date) {
    super()
    this.value = date
  }

  /**
   * Returns a new Date from the locale-specific string representation.
   *
   * @param {Options | Locale} [optionsOrLocaleString] A {@link Locale} string or `{ localeString, date }` options.
   * @param {Date} [date] Date to convert when the first argument is a locale string.
   * @returns A new `Date` parsed from the locale string.
   * @example
   * ```ts
   * new NewDate(new Date()).localeDate('en-US')
   * ```
   */
  localeDate = function (optionsOrLocaleString?: Options | Locale, date?: Date): Date {
    let localeStr: Locale = 'en-US'
    let d: Date = new Date()

    if (typeof optionsOrLocaleString === 'object' && optionsOrLocaleString !== null) {
      const { localeString, date } = optionsOrLocaleString
      localeStr = localeString || 'en-US'
      d = date || new Date()
    } else if (typeof optionsOrLocaleString === 'string') {
      localeStr = optionsOrLocaleString
      d = date || new Date()
    }

    return new Date(d.toLocaleString(localeStr))
  }

  /**
   * Formats the date according to the given format string.
   *
   * Supports `YYYY`, `MM`, `DD`, `HH`, `mm`, `ss` tokens.
   *
   * @param {string} formatStr Format string (e.g. `'YYYY-MM-DD'`).
   * @returns {string} The formatted date string.
   * @example
   * ```ts
   * new NewDate(new Date('2024-03-15')).format('YYYY/MM/DD')
   * ```
   */
  format = function (this: Date, formatStr: string): string {
    const year = this.getFullYear().toString()
    const month = (this.getMonth() + 1).toString().padStart(2, '0')
    const day = this.getDate().toString().padStart(2, '0')
    const seconds = this.getSeconds().toString().padStart(2, '0')
    const minutes = this.getMinutes().toString().padStart(2, '0')
    const hours = this.getHours().toString().padStart(2, '0')
    return formatStr
      .replace(/YYYY/g, year)
      .replace(/MM/g, month)
      .replace(/DD/g, day)
      .replace(/ss/g, seconds)
      .replace(/mm/g, minutes)
      .replace(/HH/g, hours)
  }

  /**
   * Returns a copy of the wrapped Date value.
   *
   * @returns A new `Date` with the same time value.
   */
  toDate(): Date {
    return new Date(this.value)
  }
}

export { NewDate }
export default { NewDate }
