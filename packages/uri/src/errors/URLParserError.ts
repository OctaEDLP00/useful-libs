/**
 * Custom error class for URL parsing operations.
 */
class URLParserError extends Error {
  constructor(message: string) {
    super(message)
    this.name = 'URLParserError'
    if (Error.captureStackTrace) {
      Error.captureStackTrace(this, URLParserError)
    }
  }
}

export { URLParserError }
export default { URLParserError }
