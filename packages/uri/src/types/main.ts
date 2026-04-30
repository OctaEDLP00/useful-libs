/**
 * Options for updating URL parameters.
 */
interface UpdateParamOptions {
  /**
   * If true, the modification will not be applied to the current instance but returned as a string.
   */
  readonly returnAsString?: boolean
}

/**
 * Represents the structure of query parameters as an object.
 */
type URLParams = Record<string, string | number | boolean | null | undefined>

interface MatchPathResult {
  readonly matches: boolean
  readonly params: Record<string, string>
}

interface NormalizeOptions {
  /** Remove 'www.' prefix from the hostname */
  readonly removeWWW?: boolean
  /** Ensure the URL ends with a trailing slash */
  readonly trailingSlash?: boolean
  /** Force the URL to lowercase */
  readonly lowercase?: boolean
}

export type { URLParams, UpdateParamOptions, MatchPathResult, NormalizeOptions }
