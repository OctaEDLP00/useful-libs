import { zeroPad } from './zeroPad.js'

/**
 * Formats an hour/minute pair as `HH:MM`.
 * @param hour - Hour (0-23).
 * @param minute - Minute (0-59).
 * @returns Zero-padded time string.
 */
export function formatTime(hour: number, minute: number): string {
  return `${zeroPad(hour)}:${zeroPad(minute)}`
}
