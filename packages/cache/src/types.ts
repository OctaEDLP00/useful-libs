/** Options accepted by the `Cache` constructor. */
interface CacheOptions {
  /** Maximum live entries (oldest evicted first). @default Infinity */
  max?: number
  /** Time-to-live in ms (`0` = no expiry). @default 0 */
  ttl?: number
}

export type { CacheOptions }
