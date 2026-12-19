/**
 * Error thrown when a URL cannot be parsed by {@link URLManager}.
 */
class URLParserError extends Error {
  /**
   * Creates a URL parsing error.
   *
   * @param message - Human-readable description of the invalid URL.
   */
  constructor(message: string) {
    super(message)
    this.name = 'URLParserError'
    const captureStackTrace = (
      Error as unknown as {
        captureStackTrace?: (target: object, constructorOpt?: unknown) => void
      }
    ).captureStackTrace
    if (captureStackTrace) {
      captureStackTrace(this, URLParserError)
    }
  }
}

export { URLParserError }
export default { URLParserError }
