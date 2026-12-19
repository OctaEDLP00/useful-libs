import { rm } from 'node:fs/promises'
import { defineConfig } from 'tsdown'

const outDir = new URL('../../build/csvx', import.meta.url)

/**
 * Both entries are browser/Node boundary points, so each one is built as a
 * self-contained file. This replaces tsup's `splitting: false`: tsdown always
 * splits shared code for multi-entry builds, while `codeSplitting: false` is
 * only accepted for a single input.
 *
 * The two configs run in parallel against the same output directory, so the
 * clean-up is shared through a single promise instead of `clean: true`.
 */
let cleaned: Promise<void> | undefined
function cleanOutDir(): Promise<void> {
  cleaned ??= rm(outDir, { recursive: true, force: true })
  return cleaned
}

export default defineConfig(
  ['./index.ts', './node.ts'].map(entry => ({
    entry: [entry],
    format: ['esm'],
    dts: true,
    outDir: '../../build/csvx',
    outExtensions: () => ({ js: '.js', dts: '.d.ts' }),
    outputOptions: { codeSplitting: false },
    clean: false,
    hooks: { 'build:prepare': cleanOutDir },
  })),
)
