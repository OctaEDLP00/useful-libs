/** JSON primitive value. */
type JsonPrimitive = string | number | boolean | null
/** Any JSON value. */
export type Json = JsonPrimitive | Array<Json> | { [key: string]: Json }

/**
 * Represent a parsed HTML element in JSON form.
 */
export interface HtmlNode {
  /** Tag name in lowercase (`#text` for text nodes, `#document` for roots). */
  tag: string
  /** Child nodes. */
  children: Array<HtmlNode>
  /** Attributes, when present. */
  attrs?: Record<string, string>
  /** Text content, only on `#text` nodes. */
  text?: string
}

/** Options for {@link HTMLtoJSON}. */
export interface HtmlToJsonOptions {
  /** Whitelist of allowed tag names. Empty means no restriction. */
  allowTags?: Array<string>
  /** Blacklist of disallowed tag names. */
  blockTags?: Array<string>
  /** When `true`, drop script, style, iframe, object, embed, noscript. */
  sanitize?: boolean
  /** When `true`, collapsed whitespace in text nodes. @default true */
  collapseWhitespace?: boolean
}

/** Options for {@link JSONtoHTML}. */
export interface JsonToHtmlOptions {
  /** Disable runtime validation of the node shape. @default false */
  noValidate?: boolean
}

/** Options for {@link JSONtoYAML}. */
export interface JsonToYamlOptions {
  /** Number of spaces per indent level. @default 2 */
  indent?: number
  /** Quote string keys? Strings are quoted only when necessary. */
}

/** One non-blank, non-comment YAML line with its indent level. */
export interface Line {
  /** Leading-space count. */
  indent: number
  /** Trimmed line content. */
  content: string
  /** Whether the line is a comment. */
  isComment: boolean
  /** Whether the line is blank. */
  isBlank: boolean
}

/** Result of parsing one YAML block. */
export interface BlockResult {
  /** Parsed JSON value. */
  value: Json
  /** Index of the first unconsumed line. */
  nextIndex: number
}

/** Options for {@link flatten}. */
export interface FlattenOptions {
  /** Separator between key parts. @default '.' */
  separator?: string
  /**
   * When `true`, arrays are preserved as-is instead of being expanded.
   * @default false
   */
  arraysAsObjects?: boolean
  /** Max depth. Negative/undefined means unlimited. */
  maxDepth?: number
}

/** Options for {@link JSONSchematoTSDefinition}. */
export interface SchemaToTsOptions {
  /** Name of the root interface. @default 'Root' */
  rootName?: string
  /** Emit `type X = ...` for `$ref`-less root. @default false */
  exportType?: boolean
  /** Emit additional "unknown" fields guard. */
}

/** Media payload kind. */
type MediaKind = 'text' | 'audio' | 'video'

/**
 * Options describing the source of media to decode.
 */
export interface DecodeSource {
  /** Media payload kind. */
  kind: MediaKind
  /** Input bytes or text. */
  data: Uint8Array | string
  /** Content type / mime (e.g. `audio/opus`). */
  mimeType?: string
}

/**
 * Result of a decode operation.
 */
export interface DecodeResult {
  /** Media payload kind. */
  kind: MediaKind
  /** Human-readable text for `text`; plain value otherwise. */
  text?: string
  /** Number of output samples (audio/video frames). */
  count?: number
  /** Whether the native WebCodecs API was used. */
  usedWebCodecs: boolean
}

/**
 * Options describing media to encode.
 */
export interface EncodeSource {
  /** Media payload kind. */
  kind: MediaKind
  /**
   * Text to encode, or for audio/video an array of "raw" chunks (numbers
   * or typed arrays) to feed an encoder.
   */
  data: string | Array<unknown>
  /** Content type / mime of the output. */
  mimeType?: string
}

/**
 * Result of an encode operation.
 */
export interface EncodeResult {
  /** Media payload kind. */
  kind: MediaKind
  /** Encoded bytes. */
  data: Uint8Array
  /** Whether the native WebCodecs API was used. */
  usedWebCodecs: boolean
}

/**
 * Options describing the source of media to decode.
 */
export interface DecodeSource {
  /** Media payload kind. */
  kind: MediaKind
  /** Input bytes or text. */
  data: Uint8Array | string
  /** Content type / mime (e.g. `audio/opus`). */
  mimeType?: string
}

/**
 * Result of a decode operation.
 */
export interface DecodeResult {
  /** Media payload kind. */
  kind: MediaKind
  /** Human-readable text for `text`; plain value otherwise. */
  text?: string
  /** Number of output samples (audio/video frames). */
  count?: number
  /** Whether the native WebCodecs API was used. */
  usedWebCodecs: boolean
}

/**
 * Options describing media to encode.
 */
export interface EncodeSource {
  /** Media payload kind. */
  kind: MediaKind
  /**
   * Text to encode, or for audio/video an array of "raw" chunks (numbers
   * or typed arrays) to feed an encoder.
   */
  data: string | Array<unknown>
  /** Content type / mime of the output. */
  mimeType?: string
}

/**
 * Result of an encode operation.
 */
export interface EncodeResult {
  /** Media payload kind. */
  kind: MediaKind
  /** Encoded bytes. */
  data: Uint8Array
  /** Whether the native WebCodecs API was used. */
  usedWebCodecs: boolean
}

/**
 * A parsed 5-field cron expression (minute hour day-of-month month day-of-week).
 */
export interface CronFields {
  /** Minute values (0-59) or `'*'`. */
  minute: Array<number> | string
  /** Hour values (0-23) or `'*'`. */
  hour: Array<number> | string
  /** Day-of-month values (1-31) or `'*'`. */
  dayOfMonth: Array<number> | string
  /** Month values (1-12) or `'*'`. */
  month: Array<number> | string
  /** Day-of-week values (0-6, 0 = Sunday) or `'*'`. */
  dayOfWeek: Array<number> | string
}

/**
 * Options for building a cron expression from JSON.
 */
export interface JsonHsToCronOptions {
  /** When `true`, returns the empty alternation for "* * * * *". */
  emptyForWildcard?: boolean
}
