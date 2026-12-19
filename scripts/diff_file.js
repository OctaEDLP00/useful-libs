#!/usr/bin/env bun
//  @ts-check
/// <reference types="node">
import { isAbsolute, join, resolve } from 'node:path'
import { readFile, writeFile } from 'node:fs/promises'
import { argv } from 'node:process'
import { parseArgs, styleText } from 'node:util'

/**
 * @typedef Added
 * @property {'added'} op
 * @property {string} line
 * @property {number} index
 *
 * @typedef Removed
 * @property {'removed'} op
 * @property {string} line
 * @property {number} index
 *
 * @typedef Unchanged
 * @property {'unchanged'} op
 * @property {string} line
 *
 * @typedef {Added | Removed | Unchanged} LineDiff
 */

/**
 * Rebuilds text by walking `before` lines with an op script.
 *
 * @param {Array<string>} lines Original lines.
 * @param {Array<LineDiff>} ops Script from `diffLines` (order matters, indices ignored).
 * @returns {Array<string>}
 * @throws {Error} When a `removed`/`unchanged` line mismatches.
 * @example
 * ```ts
 * applyLinePatch(['a', 'b'], diffLines('a\nb', 'a\nc')) // ['a', 'c']
 * ```
 */
function applyLinePatch(lines, ops) {
  const out = [...lines]
  let cursor = 0
  for (const { op, line } of ops) {
    if (op === 'added') {
      out.splice(cursor, 0, line)
      cursor++
    } else {
      if (out[cursor] !== line) {
        throw new Error(`Patch mismatch at line ${cursor}: expected "${line}"`)
      }
      if (op === 'removed') out.splice(cursor, 1)
      else cursor++
    }
  }
  return out
}

/**
 * @param {string} text
 * @returns {Array<string>}
 */
function splitLines(text) {
  /**
   * @param {unknown} value
   * @returns
   */
  const isNullOrUndefined = value => value == null || typeof value === 'undefined'
  return !isNullOrUndefined(text) ? text.split('\n') : []
}

/**
 * Normalizes checked markdown task items (`- [x]` / `- [X]`) to unchecked (`- [ ]`)
 * so diffing only flags structural text changes, not check state flips.
 * @param {string} line Markdown line to normalize.
 * @returns {string} Line with checked boxes normalized for comparison.
 */
function normalizeCheckboxForDiff(line) {
  return line.replace(/^(\s*-\s*)\[[xX]\](\s+)/, '$1[ ]$2')
}

/**
 * Line diff via longest-common-subsequence, emitted as a forward
 * edit script (`unchanged` keeps the apply cursor aligned).
 *
 * @param {string} before Original text.
 * @param {string} after New text.
 * @returns {Array<LineDiff>}
 * @example
 * ```ts
 * diffLines('a\nb', 'a\nc') // [unchanged a, removed b@1, added c@1]
 * ```
 */
function diffLines(before, after) {
  const rawBefore = splitLines(before)
  const rawAfter = splitLines(after)
  const a = rawBefore.map(normalizeCheckboxForDiff)
  const b = rawAfter.map(normalizeCheckboxForDiff)
  const dp = Array.from({ length: a.length + 1 }, () => new Array(b.length + 1).fill(0))

  for (let i = a.length - 1; i >= 0; i--) {
    for (let j = b.length - 1; j >= 0; j--) {
      dp[i][j] = a[i] === b[j] ? dp[i + 1][j + 1] + 1 : Math.max(dp[i + 1][j], dp[i][j + 1])
    }
  }

  /** @type {Array<LineDiff>} */
  const ops = []

  let i = 0
  let j = 0

  while (i < a.length && j < b.length) {
    if (a[i] === b[j]) {
      ops.push({ op: 'unchanged', line: rawBefore[i] })
      i++
      j++
    } else if (dp[i + 1][j] >= dp[i][j + 1]) {
      ops.push({ op: 'removed', line: rawBefore[i], index: i })
      i++
    } else {
      ops.push({ op: 'added', line: rawAfter[j], index: j })
      j++
    }
  }
  while (i < a.length) {
    ops.push({ op: 'removed', line: rawBefore[i], index: i })
    i++
  }
  while (j < b.length) {
    ops.push({ op: 'added', line: rawAfter[j], index: j })
    j++
  }
  return ops
}

/**
 * Resolves a file path against `baseDir` unless already absolute.
 * @param {string} baseDir Base directory path.
 * @param {string} targetPath File name or relative/absolute path.
 * @returns {string} Resolved file path.
 */
function resolveTargetPath(baseDir, targetPath) {
  return isAbsolute(targetPath) ? targetPath : join(baseDir, targetPath)
}

/**
 * @typedef {'black' | 'red' | 'green' | 'yellow' | 'blue' | 'magenta' | 'cyan' | 'white' | 'gray'} FgColor
 * @typedef {'bgBlack' | 'bgRed' | 'bgGreen' | 'bgYellow' | 'bgBlue' | 'bgMagenta' | 'bgCyan' | 'bgWhite' | 'bgGray'} BgColor
 * @typedef {'bold' | 'italic' | 'underline' | 'strikethrough' | 'dim' | 'inverse'} TextModifier
 * @typedef {FgColor | BgColor | TextModifier} StyleFormat
 */

/** @type {Record<string, FgColor>} */
const FG_CODES = {
  c: 'cyan',
  r: 'red',
  g: 'green',
  y: 'yellow',
  b: 'blue',
  m: 'magenta',
  w: 'white',
  k: 'black',
}

/** @type {Record<string, TextModifier>} */
const MODIFIER_CODES = {
  B: 'bold', // `&B` bold (using uppercase `B` so `&b` stays blue)
  U: 'underline', // `&U` underline
  I: 'italic', // `&I` italic
  S: 'strikethrough', // `&S` strikethrough
  D: 'dim', // `&D` dim
  V: 'inverse', // `&V` inverse
}

/** @type {{ fg: Record<string, FgColor>, bg: Record<string, BgColor>, mod: Record<string, TextModifier> }} */
const STYLES = {
  fg: {
    cyan: 'cyan',
    red: 'red',
    green: 'green',
    yellow: 'yellow',
    blue: 'blue',
    magenta: 'magenta',
    white: 'white',
    black: 'black',
    gray: 'gray',
  },
  bg: {
    red: 'bgRed',
    cyan: 'bgCyan',
    green: 'bgGreen',
    yellow: 'bgYellow',
    blue: 'bgBlue',
    magenta: 'bgMagenta',
    white: 'bgWhite',
    black: 'bgBlack',
    gray: 'bgGray',
  },
  mod: {
    bold: 'bold',
    underline: 'underline',
    italic: 'italic',
    strikethrough: 'strikethrough',
    dim: 'dim',
    inverse: 'inverse',
  },
}

/**
 * Applies all currently active styles to a string chunk using `styleText`.
 * @param {Set<StyleFormat>} activeStyles Active styles to apply.
 * @param {string} chunk Text segment to format.
 * @returns {string} Styled text chunk.
 */
function applyActiveStyles(activeStyles, chunk) {
  if (activeStyles.size === 0) return chunk
  return styleText([...activeStyles], chunk)
}

/**
 * Removes any active foreground color from the style set.
 * @param {Set<StyleFormat>} activeStyles Active style set.
 */
function clearFg(activeStyles) {
  for (const fg of Object.values(STYLES.fg)) {
    activeStyles.delete(fg)
  }
}

/**
 * Removes any active background color from the style set.
 * @param {Set<StyleFormat>} activeStyles Active style set.
 */
function clearBg(activeStyles) {
  for (const bg of Object.values(STYLES.bg)) {
    activeStyles.delete(bg)
  }
}

/**
 * Parses inline formatting codes (`&c`, `&B`, `&U`, `&bg:red`, `&0`, `&&`)
 * into ANSI output using `node:util`'s `styleText`.
 * @param {string} text Input string with formatting codes.
 * @returns {string} ANSI-formatted string.
 */
function parseColors(text) {
  /** @type {Set<StyleFormat>} */
  const activeStyles = new Set()
  let output = ''
  let i = 0

  while (i < text.length) {
    if (text[i] === '&' && i + 1 < text.length) {
      // Escaped ampersand (`&&`)
      if (text[i + 1] === '&') {
        output += applyActiveStyles(activeStyles, '&')
        i += 2
        continue
      }

      // Reset all styles (`&0`)
      if (text[i + 1] === '0') {
        activeStyles.clear()
        i += 2
        continue
      }

      // Background by name: `&bg:red`
      if (text.startsWith('bg:', i + 1)) {
        const match = /^[a-z]+/i.exec(text.slice(i + 4))
        if (match) {
          const bgFormat = STYLES.bg[match[0].toLowerCase()]
          if (bgFormat) {
            clearBg(activeStyles)
            activeStyles.add(bgFormat)
            i += 4 + match[0].length
            continue
          }
        }
      }

      // Modifiers (`&B`, `&U`, `&I`, `&S`, `&D`, `&V`)
      const modFormat = MODIFIER_CODES[text[i + 1]]
      if (modFormat) {
        activeStyles.add(modFormat)
        i += 2
        continue
      }

      // Foreground color code (`&c`, `&r`, `&b`, etc.)
      const fgFormat = FG_CODES[text[i + 1].toLowerCase()]
      if (fgFormat) {
        clearFg(activeStyles)
        activeStyles.add(fgFormat)
        i += 2
        continue
      }
    }

    output += applyActiveStyles(activeStyles, text[i])
    i++
  }

  return output
}

function getFileName() {
  return process.argv[1].split('/').at(-1)
}

/**
 * Prints the CLI version string to stdout with color formatting.
 * @returns {void}
 */
function showVersion() {
  console.log(parseColors(`&B&c${getFileName()}&0 &D(v0.1.0)&0`))
}

/**
 * Prints formatted CLI usage instructions, options, and examples to stdout.
 * @returns {void}
 */
function showHelp() {
  const helpText = [
    `&B&cUsage:&0 &B${getFileName()}&0 &D[options]&0`,
    '',
    'Merges two Markdown files via LCS line diffing while preserving checked &g[x]&0 items.',
    '',
    '&B&yOptions:&0',
    '  &c-d, --directory <path>&0  Base directory for relative paths &D(default: ../packages/codec)&0',
    '      &c--old <file>&0        Original Markdown file &D(default: _IMPLEMENTATION.md)&0',
    '      &c--new <file>&0        Updated Markdown file &D(default: IMPLEMENTATION.md)&0',
    '  &c-o, --output <file>&0     Output Markdown file &D(default: NEW_IMPLEMENTATION.md)&0',
    '  &c-v, --version&0           Show version number and exit',
    '  &c-h, --help&0              Show this help message and exit',
    '',
    '&B&yExamples:&0',
    '  &D# Run with defaults against packages/codec&0',
    `  ${process.argv0} ./scripts/${getFileName()}`,
    '',
    '  &D# Custom directory and output filename&0',
    `  ${process.argv0} ./scripts/${getFileName()} -d packages/other -o MERGED.md`,
    '',
    '&B&yNotes:&0',
    '  &m*&0 Relative file paths resolve against &c--directory&0; absolute paths are used as-is.',
    '  &m*&0 Checked tasks (&g- [x]&0) are normalized during diffing so existing progress is kept.',
  ].join('\n')

  console.log(parseColors(helpText))
}

async function main() {
  const args = argv.slice(2)

  /**
   * @satisfies {import('node:util').ParseArgsOptionsConfig}
   */
  const options = {
    directory: { type: 'string', short: 'd' },
    old: { type: 'string' },
    new: { type: 'string' },
    output: { type: 'string', short: 'o' },
    version: { type: 'boolean', short: 'v' },
    help: { type: 'boolean', short: 'h' },
  }

  const { values } = parseArgs({ args, options })

  if (values.help) {
    showHelp()
    return
  }
  if (values.version) {
    showVersion()
    return
  }

  const defaultDir = join(import.meta.dirname, '..', 'packages', 'codec')
  const dir = values.directory ? resolve(values.directory) : defaultDir

  const oldFile = resolveTargetPath(dir, values.old ?? '_IMPLEMENTATION.md')
  const newFile = resolveTargetPath(dir, values.new ?? 'IMPLEMENTATION.md')
  const outputFile = resolveTargetPath(dir, values.output ?? 'NEW_IMPLEMENTATION.md')

  const [contentOldFile, contentNewFile] = await Promise.all([
    readFile(oldFile, { encoding: 'utf-8', flag: 'r' }),
    readFile(newFile, { encoding: 'utf-8', flag: 'r' }),
  ])

  const diff = diffLines(contentOldFile, contentNewFile)
  const patchedLines = applyLinePatch(splitLines(contentOldFile), diff)

  await writeFile(outputFile, patchedLines.join('\n'), {
    encoding: 'utf-8',
  })

  console.log(`Generated file: ${outputFile}`)
}

await main()
// console.log()
