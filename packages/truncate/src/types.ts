/** Options accepted by {@link truncate}. */
interface TruncateOptions {
  /** String appended to truncated text. @default '…' */
  omission?: string
  /**
   * When `true`, cut at the last space within the limit instead of
   * mid-word (falls back to a hard cut when there is no space).
   * @default false
   */
  wordBoundary?: boolean
}

export type { TruncateOptions }
