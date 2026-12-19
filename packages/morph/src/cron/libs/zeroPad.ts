/**
 * Pads a number to two digits.
 * @param n - Number to pad.
 * @returns Zero-padded string.
 */
export function zeroPad(n: number): string {
  return String(n).padStart(2, '0')
}
