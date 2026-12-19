/** Options accepted by {@link slugify}. */
interface SlugifyOptions {
  /** Replacement for runs of non-alphanumeric characters. @default '-' */
  separator?: string
  /** Lowercase the output. @default true */
  lowercase?: boolean
  /**
   * When `true`, only ASCII letters/numbers survive; when `false`,
   * unicode letters/numbers are kept too. @default true
   */
  strict?: boolean
}

export type { SlugifyOptions }
