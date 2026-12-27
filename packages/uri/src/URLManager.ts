import { URLParserError } from './errors/URLParserError.js'
import type { URLParams, MatchPathResult, NormalizeOptions } from './types/main.js'

/**
 * Mutable URL parser and manipulator wrapping the native `URL`.
 */
class URLManager {
  private urlInstance: URL
  private trackingParams: Set<string> = new Set<string>([
    'utm_source',
    'utm_medium',
    'utm_campaign',
    'utm_term',
    'utm_content',
    'fbclid',
    'gclid',
  ])

  /**
   * Initializes the URLManager with a string or URL object.
   * @param {string | URL} url - The base URL to manage.
   * @throws {URLParserError} If the URL is invalid.
   */
  constructor(url: string | URL) {
    try {
      this.urlInstance = !this.isInstanceURL(url) ? new URL(url) : url
    } catch {
      throw new URLParserError(`The URL entered is incorrect: ${url}`)
    }
  }

  private isInstanceURL(url: unknown): url is URL {
    return url instanceof URL
  }

  /**
   * Returns the protocol without the trailing colon (e.g. `'https'`).
   * @returns The protocol.
   */
  public getProtocol(): string {
    return this.urlInstance.protocol.replace(':', '')
  }

  /**
   * Returns the hostname without port (e.g. `'example.com'`).
   * @returns The hostname.
   */
  public getHostname(): string {
    return this.urlInstance.hostname
  }

  /**
   * Returns the explicit port, or `''` when the URL uses the default port.
   * @returns The port string.
   */
  public getPort(): string {
    return this.urlInstance.port
  }

  /**
   * Returns the pathname (e.g. `'/path'`).
   * @returns The pathname.
   */
  public getPath(): string {
    return this.urlInstance.pathname
  }

  /**
   * Returns the fragment with the leading `#`, or without it when requested.
   * @param replacer - When true, omits the leading `#`.
   * @returns The hash fragment.
   */
  public getHash(replacer?: boolean): string {
    return replacer ? this.urlInstance.hash.replace('#', '') : this.urlInstance.hash
  }

  /**
   * Returns all search parameters as a plain object.
   * @returns {Record<string, string>}
   */
  public getParams(): Record<string, string> {
    return Object.fromEntries(this.urlInstance.searchParams)
  }

  /**
   * Returns the value of a single query parameter.
   * @param key - The parameter name.
   * @returns The value, or `null` when absent.
   */
  public getParam(key: string): string | null {
    return this.urlInstance.searchParams.get(key) ?? null
  }

  /**
   * Updates or deletes multiple parameters (`null`/`undefined` deletes the key).
   * @param params - The parameters to update.
   * @returns This instance for chaining.
   */
  public setParams(params: URLParams): this {
    Object.entries(params).forEach(([key, value]) => {
      if (value == null) {
        this.urlInstance.searchParams.delete(key)
      } else {
        this.urlInstance.searchParams.set(key, String(value))
      }
    })
    return this
  }

  /**
   * Toggles a parameter: removes it when it already equals `value`, otherwise sets it.
   * @param key - The parameter key.
   * @param value - The value to toggle.
   * @returns This instance for chaining.
   */
  public toggleParam(key: string, value: string): this {
    if (this.urlInstance.searchParams.get(key) === value) {
      this.urlInstance.searchParams.delete(key)
    } else {
      this.urlInstance.searchParams.set(key, value)
    }
    return this
  }

  /**
   * Removes a single query parameter.
   * @param key - The parameter name to delete.
   * @returns This instance for chaining.
   */
  public removeParam(key: string): this {
    this.urlInstance.searchParams.delete(key)
    return this
  }

  /**
   * Checks if the URL uses HTTPS.
   * @returns `true` when the protocol is `https:`.
   */
  public isSecure(): boolean {
    return this.urlInstance.protocol === 'https:'
  }

  /** Registers a custom query parameter for removal by `clearTracking`. */
  public addTracking(tracking: string) {
    this.trackingParams.add(tracking)
  }

  /**
   *
   * @returns {Set<string>} Tracking params
   */
  private getTracking(): Set<string> {
    return this.trackingParams
  }

  /**
   * Removes common and custom tracking parameters (`utm_*`, `fbclid`, `gclid`).
   * @param trackings - Additional tracking parameter names to remove.
   * @returns This instance for chaining.
   */
  public clearTracking(...trackings: Array<string>): this {
    if (trackings) {
      for (const tracking of trackings) this.addTracking(tracking)
    }
    this.getTracking().forEach(param => this.urlInstance.searchParams.delete(param))
    return this
  }

  /**
   * Normalizes the URL (lowercase, `www.` removal, trailing-slash handling).
   * @param options - Normalization flags; see {@link NormalizeOptions}.
   * @returns This instance for chaining.
   */
  public normalize(options: NormalizeOptions = {}): this {
    const { removeWWW = true, trailingSlash = false, lowercase = true } = options

    let href = lowercase ? this.urlInstance.href.toLowerCase() : this.urlInstance.href

    if (removeWWW) {
      href = href.replace(/\/\/(www\.)/, '//')
    }

    this.urlInstance = new URL(href)

    if (trailingSlash && !this.urlInstance.pathname.endsWith('/')) {
      this.urlInstance.pathname += '/'
    } else if (
      !trailingSlash &&
      this.urlInstance.pathname.endsWith('/') &&
      this.urlInstance.pathname !== '/'
    ) {
      this.urlInstance.pathname = this.urlInstance.pathname.slice(0, -1)
    }

    return this
  }

  /**
   * Gets a query parameter as a number, falling back when missing or non-numeric.
   * @param key - The parameter name.
   * @param defaultValue - Fallback value (default: `0`).
   * @returns The parsed number or `defaultValue`.
   */
  public getNumericParam(key: string, defaultValue: number = 0): number {
    const value = this.urlInstance.searchParams.get(key)
    if (value === null) return defaultValue

    const parsed = Number(value)
    return isNaN(parsed) ? defaultValue : parsed
  }

  /**
   * Checks if the hostname equals `baseDomain` or one of its subdomains.
   * @param baseDomain - Base domain to compare against (e.g. `'example.com'`).
   * @returns `true` when internal.
   */
  public isInternal(baseDomain: string): boolean {
    return (
      this.urlInstance.hostname === baseDomain ||
      this.urlInstance.hostname.endsWith(`.${baseDomain}`)
    )
  }

  /**
   * Extracts the root domain (last two labels, e.g. `sub.example.com` to `example.com`).
   * @returns The root domain.
   */
  public getDomain(): string {
    const parts = this.urlInstance.hostname.split('.')
    if (parts.length <= 2) return this.urlInstance.hostname
    return parts.slice(-2).join('.')
  }

  /**
   * Joins path segments with single slashes and no trailing slash.
   * @param segments - Path pieces to join.
   * @returns The joined path.
   */
  public static joinPath(...segments: Array<string>): string {
    return segments
      .join('/')
      .replace(/\/+/g, '/') // Remove double slashes
      .replace(/\/+$/, '') // Remove trailing slash
      .replace(/^(.+)\/$/, '$1') // Final cleanup
  }

  /**
   * Matches the pathname against a pattern with `:param` segments.
   * @param pattern - Pattern to match (e.g. `'/user/:id'`).
   * @returns Whether it matched plus captured params; see {@link MatchPathResult}.
   */
  public matchPath(pattern: string): MatchPathResult {
    const path = this.urlInstance.pathname
    const patternParts = pattern.split('/').filter(Boolean)
    const pathParts = path.split('/').filter(Boolean)

    if (patternParts.length !== pathParts.length) {
      return { matches: false, params: {} }
    }

    const params: Record<string, string> = {}
    const matches = patternParts.every((part, i) => {
      if (part.startsWith(':')) {
        params[part.slice(1)] = pathParts[i]
        return true
      }
      return part === pathParts[i]
    })

    return { matches, params }
  }

  /**
   * Returns the full URL as a string.
   * @returns The serialized URL.
   */
  public toString(): string {
    return this.urlInstance.toString()
  }
}

export { URLManager }
export default { URLManager }
