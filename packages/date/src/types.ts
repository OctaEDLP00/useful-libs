import type { LOCALE_TYPE } from './const.js'

declare global {
  /** A BCP 47 locale string from {@link LOCALE_TYPE} values (e.g. `'en-US'`). */
  type Locale = (typeof LOCALE_TYPE)[keyof typeof LOCALE_TYPE]

  /** Options accepted by {@link NewDateImpl.localeDate}. */
  interface Options {
    /** Locale string to format with. Defaults to `'en-US'`. */
    localeString?: Locale
    /** Date to convert. Defaults to `new Date()`. */
    date?: Date
  }

  /** Public surface implemented by `NewDate`. */
  interface NewDateImpl {
    /** Returns a new Date from the locale-specific string representation. */
    localeDate(optionsOrLocaleString?: Options | Locale, date?: Date): Date
    /** Formats the date with `YYYY`, `MM`, `DD`, `HH`, `mm`, `ss` tokens. */
    format(this: Date, formatStr: string): string
  }
}

export {}
