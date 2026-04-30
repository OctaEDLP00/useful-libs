class NewDate extends Date implements NewDateImpl {
  readonly value: Date

  constructor(date: Date) {
    super()
    this.value = date
  }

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

  format = function (this: Date, formatStr: string): string {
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

  toDate(): Date {
    return new Date(this.value)
  }
}

export { NewDate }
export default { NewDate }
