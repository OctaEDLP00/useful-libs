import { URLParserError } from './errors/URLParserError.js'
import type { URLParams, MatchPathResult, NormalizeOptions } from './types/main.js'

class URLManager {
  private urlInstance: URL

  /**
   * Initializes the URLManager with a string or URL object.
   * @param {string | URL} url - The base URL to manage.
   * @throws {URLParserError} If the URL is invalid.
   */
  constructor(url: string | URL) {
    try {
      this.urlInstance = typeof url === 'string' ? new URL(url) : url
    } catch {
      throw new URLParserError(`The URL entered is incorrect: ${url}`)
    }
  }

  /**
   * Returns all search parameters as a plain object.
   * @returns {Record<string, string>}
   */
  public getParams(): Record<string, string> {
    return Object.fromEntries(this.urlInstance.searchParams)
  }

  /**
   * Updates or deletes multiple parameters.
   * @param {URLParams} params - The parameters to update.
   * @returns {URLManager} The instance for chaining.
   */
  public setParams(params: URLParams): this {
    Object.entries(params).forEach(([key, value]) => {
      if (value === null || value === undefined) {
        this.urlInstance.searchParams.delete(key)
      } else {
        this.urlInstance.searchParams.set(key, String(value))
      }
    })
    return this
  }

  /**
   * Toggles a parameter between two states or removes it if it exists.
   * @param {string} key - The parameter key.
   * @param {string} value - The value to toggle.
   * @returns {URLManager}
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
   * Checks if the URL is secure (HTTPS).
   * @returns {boolean}
   */
  public isSecure(): boolean {
    return this.urlInstance.protocol === 'https'
  }

  /**
   * Clears common tracking parameters (UTM).
   * @returns {URLManager}
   */
  public clearTracking(): this {
    const trackingParams = [
      'utm_source',
      'utm_medium',
      'utm_campaign',
      'utm_term',
      'utm_content',
      'fbclid',
      'gclid',
    ]
    trackingParams.forEach(param => this.urlInstance.searchParams.delete(param))
    return this
  }

  /**
   * Normalizes the URL based on provided options.
   * @param {NormalizeOptions} options
   * @returns {URLManager}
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
   * Gets a specific param as a number.
   * @param {string} key
   * @param {number} defaultValue
   * @returns {number}
   */
  public getNumericParam(key: string, defaultValue: number = 0): number {
    const value = this.urlInstance.searchParams.get(key)
    if (value === null) return defaultValue

    const parsed = Number(value)
    return isNaN(parsed) ? defaultValue : parsed
  }

  /**
   * Checks if the URL belongs to the same domain as the provided base.
   * @param {string} baseDomain - e.g., 'google.com'
   * @returns {boolean}
   */
  public isInternal(baseDomain: string): boolean {
    return (
      this.urlInstance.hostname === baseDomain ||
      this.urlInstance.hostname.endsWith(`.${baseDomain}`)
    )
  }

  /**
   * Extracts the root domain (e.g., sub.example.com -> example.com).
   * @returns {string}
   */
  public getDomain(): string {
    const parts = this.urlInstance.hostname.split('.')
    if (parts.length <= 2) return this.urlInstance.hostname
    return parts.slice(-2).join('.')
  }

  /**
   * Static utility to join path segments reliably.
   * @param {...string[]} segments
   * @returns {string}
   */
  public static joinPath(...segments: string[]): string {
    return segments
      .join('/')
      .replace(/\/+/g, '/') // Remove double slashes
      .replace(/\/+$/, '') // Remove trailing slash
      .replace(/^(.+)\/$/, '$1') // Final cleanup
  }

  /**
   * Matches the current URL pathname against a pattern (e.g., /user/:id).
   * @param {string} pattern
   * @returns {MatchPathResult}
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
   * Returns the final URL as a string.
   * @returns {string}
   */
  public toString(): string {
    return this.urlInstance.toString()
  }
}

export { URLManager }
export default { URLManager }
