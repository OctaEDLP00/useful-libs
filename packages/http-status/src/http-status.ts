/**
 * Standard HTTP status codes by name.
 *
 * @example
 * ```ts
 * HttpStatus.NotFound // 404
 * ```
 */
export const HttpStatus = {
  Continue: 100,
  SwitchingProtocols: 101,
  Processing: 102,
  EarlyHints: 103,
  OK: 200,
  Created: 201,
  Accepted: 202,
  NonAuthoritativeInformation: 203,
  NoContent: 204,
  ResetContent: 205,
  PartialContent: 206,
  MultiStatus: 207,
  AlreadyReported: 208,
  IMUsed: 226,
  MultipleChoices: 300,
  MovedPermanently: 301,
  Found: 302,
  SeeOther: 303,
  NotModified: 304,
  UseProxy: 305,
  TemporaryRedirect: 307,
  PermanentRedirect: 308,
  BadRequest: 400,
  Unauthorized: 401,
  PaymentRequired: 402,
  Forbidden: 403,
  NotFound: 404,
  MethodNotAllowed: 405,
  NotAcceptable: 406,
  ProxyAuthenticationRequired: 407,
  RequestTimeout: 408,
  Conflict: 409,
  Gone: 410,
  LengthRequired: 411,
  PreconditionFailed: 412,
  PayloadTooLarge: 413,
  URITooLong: 414,
  UnsupportedMediaType: 415,
  RangeNotSatisfiable: 416,
  ExpectationFailed: 417,
  ImATeapot: 418,
  MisdirectedRequest: 421,
  UnprocessableEntity: 422,
  Locked: 423,
  FailedDependency: 424,
  TooEarly: 425,
  UpgradeRequired: 426,
  PreconditionRequired: 428,
  TooManyRequests: 429,
  RequestHeaderFieldsTooLarge: 431,
  UnavailableForLegalReasons: 451,
  InternalServerError: 500,
  NotImplemented: 501,
  BadGateway: 502,
  ServiceUnavailable: 503,
  GatewayTimeout: 504,
  HTTPVersionNotsdownported: 505,
  VariantAlsoNegotiates: 506,
  InsufficientStorage: 507,
  LoopDetected: 508,
  NotExtended: 510,
  NetworkAuthenticationRequired: 511,
} as const

/** Union of all standard HTTP status codes. */
export type HttpStatusCode = (typeof HttpStatus)[keyof typeof HttpStatus]

/**
 * Any status code with autocomplete for the standard ones.
 *
 * Plain `HttpStatusCode | number` would widen to `number` and kill
 * autocompletion; intersecting with `{}` keeps the literal hints
 * while still accepting unofficial codes like `599`.
 */
export type HttpStatusCodeInput = HttpStatusCode | (number & {})

/** Reason phrase by status code. */
const ReasonPhrases: Record<number, string> = {
  100: 'Continue',
  101: 'Switching Protocols',
  102: 'Processing',
  103: 'Early Hints',
  200: 'OK',
  201: 'Created',
  202: 'Accepted',
  203: 'Non-Authoritative Information',
  204: 'No Content',
  205: 'Reset Content',
  206: 'Partial Content',
  207: 'Multi-Status',
  208: 'Already Reported',
  226: 'IM Used',
  300: 'Multiple Choices',
  301: 'Moved Permanently',
  302: 'Found',
  303: 'See Other',
  304: 'Not Modified',
  305: 'Use Proxy',
  307: 'Temporary Redirect',
  308: 'Permanent Redirect',
  400: 'Bad Request',
  401: 'Unauthorized',
  402: 'Payment Required',
  403: 'Forbidden',
  404: 'Not Found',
  405: 'Method Not Allowed',
  406: 'Not Acceptable',
  407: 'Proxy Authentication Required',
  408: 'Request Timeout',
  409: 'Conflict',
  410: 'Gone',
  411: 'Length Required',
  412: 'Precondition Failed',
  413: 'Payload Too Large',
  414: 'URI Too Long',
  415: 'Unsupported Media Type',
  416: 'Range Not Satisfiable',
  417: 'Expectation Failed',
  418: "I'm a teapot",
  421: 'Misdirected Request',
  422: 'Unprocessable Entity',
  423: 'Locked',
  424: 'Failed Dependency',
  425: 'Too Early',
  426: 'Upgrade Required',
  428: 'Precondition Required',
  429: 'Too Many Requests',
  431: 'Request Header Fields Too Large',
  451: 'Unavailable For Legal Reasons',
  500: 'Internal Server Error',
  501: 'Not Implemented',
  502: 'Bad Gateway',
  503: 'Service Unavailable',
  504: 'Gateway Timeout',
  505: 'HTTP Version Not Supported',
  506: 'Variant Also Negotiates',
  507: 'Insufficient Storage',
  508: 'Loop Detected',
  510: 'Not Extended',
  511: 'Network Authentication Required',
}

/**
 * Returns the standard reason phrase for a status code.
 *
 * @param code HTTP status code.
 * @returns The reason phrase, or `undefined` for unknown codes.
 * @example
 * ```ts
 * getReasonPhrase(404) // 'Not Found'
 * getReasonPhrase(999) // undefined
 * ```
 */
export function getReasonPhrase(code: HttpStatusCodeInput): string | undefined {
  return ReasonPhrases[code]
}

/**
 * Assigns a reason phrase in the internal table.
 *
 * @param code HTTP status code (standard or custom).
 * @param msg Reason phrase to store.
 * @returns The updated phrases table.
 */
function setReasonPhrase(code: HttpStatusCodeInput, msg: string) {
  return Object.assign(ReasonPhrases, { [code]: msg })
}

/**
 * Registers a custom reason phrase, overriding the standard one
 * (or adding an unofficial code like `599`).
 *
 * Takes {@link HttpStatusCodeInput} so standard codes autocomplete
 * while unofficial ones (like `599`) are still accepted.
 *
 * @param code HTTP status code (standard or custom).
 * @param msg Custom reason phrase.
 * @returns The previous phrase, or `undefined` when there was none.
 * @example
 * ```ts
 * createCustomReasonPhrase(200, 'Everything is fine') // 'OK'
 * getReasonPhrase(200) // 'Everything is fine'
 * ```
 */
export function createCustomReasonPhrase(
  code: HttpStatusCodeInput,
  msg: string,
): string | undefined {
  const prev = getReasonPhrase(code)
  setReasonPhrase(code, msg)
  return prev
}

const _max = (code: HttpStatusCodeInput, max: HttpStatusCodeInput) => code < max
const _min = (code: HttpStatusCodeInput, min: HttpStatusCodeInput) => code >= min

/**
 * Checks whether a status code falls in `[min, max)`.
 *
 * @param code HTTP status code.
 * @param min Inclusive lower bound.
 * @param max Exclusive upper bound.
 * @returns Whether `min <= code < max`.
 */
function inRange(
  code: HttpStatusCodeInput,
  min: HttpStatusCodeInput,
  max: HttpStatusCodeInput,
): boolean {
  return _min(code, min) && _max(code, max)
}

/**
 * Checks whether a status code is informational (`1xx`).
 * @param code HTTP status code.
 */
export function isInformational(code: HttpStatusCodeInput): boolean {
  return inRange(code, 100, 200)
}

/**
 * Checks whether a status code signals success (`2xx`).
 * @param code HTTP status code.
 */
export function isSuccess(code: HttpStatusCodeInput): boolean {
  return inRange(code, 200, 300)
}

/**
 * Checks whether a status code is a redirection (`3xx`).
 * @param code HTTP status code.
 */
export function isRedirection(code: HttpStatusCodeInput): boolean {
  return inRange(code, 300, 400)
}

/**
 * Checks whether a status code is a client error (`4xx`).
 * @param code HTTP status code.
 */
export function isClientError(code: HttpStatusCodeInput): boolean {
  return inRange(code, 400, 500)
}

/**
 * Checks whether a status code is a server error (`5xx`).
 * @param code HTTP status code.
 */
export function isServerError(code: HttpStatusCodeInput): boolean {
  return inRange(code, 500, 600)
}
