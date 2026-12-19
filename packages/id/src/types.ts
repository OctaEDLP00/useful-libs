/** Options accepted by {@link generateId}. */
interface GenerateOptions {
  /** Literal prefix prepended to every id. @default '' */
  prefix?: string
  /** First value of the sequence. @default 0 */
  start?: number
  /** Minimum width of the counter, zero-padded on the left. @default 0 */
  pad?: number
  /** Increment applied after each id — may be negative to count down. @default 1 */
  step?: number
  /** Radix used to encode the counter, from 2 to 36. @default 10 */
  radix?: number
}

export type { GenerateOptions }
