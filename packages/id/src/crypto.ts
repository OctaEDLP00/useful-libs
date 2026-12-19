/**
 * Cryptographically secure random bytes, resolved per environment:
 *
 * - **Node.js** → `node:crypto` (`randomFillSync`), looked up with the
 *   synchronous `process.getBuiltinModule()`. A static `import 'node:crypto'`
 *   would make bundlers pull the builtin into browser builds — this keeps the
 *   package isomorphic with a single entry. Web Crypto (global since Node 19)
 *   remains the fallback for Node releases without `getBuiltinModule` (< 22.3).
 * - **Web** (browsers, workers, Deno, Bun…) → the global Web Crypto API
 *   (`globalThis.crypto.getRandomValues`).
 *
 * @param length - How many bytes to generate.
 * @returns `length` random bytes.
 * @throws {Error} When no CSPRNG (node:crypto nor Web Crypto) is available.
 */
export function randomBytes(length: number): Uint8Array {
  const bytes = new Uint8Array(length)

  // Node.js (and any runtime exposing sync builtins): use `node:crypto`.
  if (typeof process !== 'undefined' && typeof process.getBuiltinModule === 'function') {
    const nodeCrypto = process.getBuiltinModule('node:crypto')
    if (nodeCrypto?.randomFillSync) {
      nodeCrypto.randomFillSync(bytes)
      return bytes
    }
  }

  // Web: Web Crypto is global in browsers, workers and modern edge runtimes.
  if (globalThis.crypto?.getRandomValues) {
    globalThis.crypto.getRandomValues(bytes)
    return bytes
  }

  throw new Error(
    'No CSPRNG available: expected node:crypto (Node.js) or globalThis.crypto (Web Crypto)',
  )
}
