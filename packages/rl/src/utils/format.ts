import { truncateVisible } from './ansi.js'

/**
 * Format a duration in milliseconds into a human-readable string.
 *
 * @param ms - Duration in milliseconds.
 * @returns `"832ms"` under a second, `"3.2s"` under a minute, otherwise `"2m 5s"`.
 *
 * @example
 * ```ts
 * formatTime(832)   // => '832ms'
 * formatTime(3200)  // => '3.2s'
 * formatTime(125000) // => '2m 5s'
 * ```
 */
export function formatTime(ms: number): string {
  if (ms < 1000) return `${ms}ms`

  const s = ms / 1000
  if (s < 60) return `${s.toFixed(1)}s`

  const m = Math.floor(s / 60)
  return `${m}m ${Math.round(s % 60)}s`
}

/** Noise patterns commonly emitted by npm/pnpm that hide the real error. */
const NOISE_PATTERNS: Array<RegExp> = [
  /^npm\s+(warn|notice|http)\b/i,
  /^npm\s+error\s*$/i,
  /^\s*$/,
  /^>\s/,
  /^added\s+\d+\s+packages/i,
  /^up to date/i,
  /^npm error A complete log of this run/i,
  /^npm error\s+[\w/\\:.-]+debug-\d+\.log$/i,
]

/**
 * Extract meaningful lines from process output, stripping ANSI codes and
 * filtering common package-manager noise.
 *
 * @param stderr - Standard error output (takes precedence).
 * @param output - Standard output used as fallback when stderr is empty.
 * @returns Filtered, trimmed lines. Empty array if nothing useful remains.
 */
export function extractErrorLines(stderr: string, output = ''): Array<string> {
  const raw = stderr?.trim() || output?.trim() || ''

  return raw
    .split('\n')
    .map(line => line.trim())
    .filter(line => line && !NOISE_PATTERNS.some(pattern => pattern.test(line)))
}

/**
 * Summarize a failed command's output into a single short reason line.
 *
 * @param stderr - Standard error output.
 * @param output - Standard output fallback.
 * @param maxWidth - Maximum length of the returned reason (default `80`).
 * @returns The first meaningful line, truncated with `…`, or `'Unknown error'`.
 *
 * @example
 * ```ts
 * summarizeError('npm WARN deprecated x\nENOENT: no such file') // => 'ENOENT: no such file'
 * ```
 */
export function summarizeError(stderr: string, output = '', maxWidth = 80): string {
  const lines = extractErrorLines(stderr, output)
  if (lines.length === 0) return 'Unknown error'
  return truncateVisible(lines[0], maxWidth)
}
