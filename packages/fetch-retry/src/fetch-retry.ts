import type { FetchRetryOptions } from './types.js'
import { retry } from '@useful-libs/retry'

/** Smuggles a retryable response through `retry`'s throw-on-exhaustion contract. */
class RetryableResponse {
  readonly response: Response

  constructor(response: Response) {
    this.response = response
  }
}

/** Marks a throwing `retryOn` predicate to bypass retries entirely. */
class PolicyError {
  readonly error: unknown

  constructor(error: unknown) {
    this.error = error
  }
}

/**
 * Fetches with retries, exponential backoff and a status policy.
 *
 * Network failures always retry (until attempts run out, rethrowing the
 * last error). Received responses retry only when `retryOn` accepts
 * them; when attempts run out the last response is returned as-is.
 *
 * The wait before retry `r` (1-based) is `delay * backoff^(r - 1)`,
 * randomized within `[0, wait]` when `jitter` is enabled.
 *
 * @param input - URL, string or `Request` (same as `fetch`).
 * @param init - `fetch` options.
 * @param options - Attempts, delay, backoff, jitter, policy and hooks.
 * @example
 * ```ts
 * const res = await fetchRetry('https://api.test/users', undefined, { attempts: 3 })
 * ```
 */
export async function fetchRetry(
  input: string | URL | Request,
  init?: RequestInit,
  options: FetchRetryOptions = {},
): Promise<Response> {
  const {
    attempts = 3,
    delay = 100,
    backoff = 2,
    jitter = false,
    retryOn = response => response.status >= 500 || response.status === 429,
    onRetry,
  } = options

  // The backoff loop lives in @useful-libs/retry; fetch-retry only maps
  // fetch semantics onto it: network errors retry as-is, retryable
  // statuses ride a sentinel (unwrapped into the last response on
  // exhaustion), and a throwing `retryOn` propagates immediately.
  return retry(
    async () => {
      const response = await fetch(input, init)
      let retryIt: boolean
      try {
        retryIt = retryOn(response)
      } catch (error) {
        throw new PolicyError(error)
      }
      if (!retryIt) return response
      throw new RetryableResponse(response)
    },
    {
      attempts,
      delay,
      backoff,
      jitter,
      shouldRetry: error => !(error instanceof PolicyError),
      onRetry: (error, attempt) => {
        if (error instanceof RetryableResponse) onRetry?.(null, error.response, attempt)
        else onRetry?.(error, null, attempt)
      },
    },
  ).catch(error => {
    if (error instanceof PolicyError) throw error.error
    if (error instanceof RetryableResponse) return error.response
    throw error
  })
}
