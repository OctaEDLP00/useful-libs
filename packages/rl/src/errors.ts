/**
 * Error codes used by {@link RlError}.
 */
export type RlErrorCode =
  /** The `menu()` method was called with an empty options array. */
  | 'EMPTY_MENU'
  /** The user interrupted the interaction (Ctrl+C or similar). */
  | 'CANCELLED'
  /** A stream operation failed or a required feature is missing. */
  | 'STREAM_ERROR'

/**
 * Error thrown by the Rl library for user-facing failures.
 *
 * Extends the built-in `Error` with a machine-readable `code` so callers can
 * react to specific failure modes (e.g. handle cancellation separately).
 */
export class RlError extends Error {
  readonly code: RlErrorCode

  /**
   * @param message - Human-readable error message.
   * @param code - Machine-readable error code.
   * @param options - Additional options, including an optional `cause`.
   */
  constructor(message: string, code: RlErrorCode = 'CANCELLED', options?: ErrorOptions) {
    super(message, options)
    this.name = 'RlError'
    this.code = code
  }
}
