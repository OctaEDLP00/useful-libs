/**
 * Options for updating URL parameters.
 */
interface UpdateParamOptions {
  /**
   * When `true`, return the updated URL as a string instead of mutating the instance.
   * @default false
   */
  readonly returnAsString?: boolean
}

/**
 * Query parameters to set; `null`/`undefined` values delete the key.
 */
type URLParams = Record<string, string | number | boolean | null | undefined>

/**
 * Result of matching a pathname against a pattern (e.g. `/user/:id`).
 */
interface MatchPathResult {
  /** Whether the pathname matched the pattern. */
  readonly matches: boolean
  /** Captured `:param` segments keyed by name; empty when there is no match. */
  readonly params: Record<string, string>
}

/**
 * Options for {@link URLManager.normalize}.
 */
interface NormalizeOptions {
  /**
   * Remove the `www.` prefix from the hostname.
   * @default true
   */
  readonly removeWWW?: boolean
  /**
   * Ensure the pathname ends with a trailing slash (`false` removes it, except for root `/`).
   * @default false
   */
  readonly trailingSlash?: boolean
  /**
   * Lowercase the whole URL href before normalizing.
   * @default true
   */
  readonly lowercase?: boolean
}

export type { URLParams, UpdateParamOptions, MatchPathResult, NormalizeOptions }
