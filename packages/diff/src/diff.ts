import type { LineDiff, ObjectDiff, PathSegment } from './types.js'
import { deepEqual } from '@useful-libs/deep-equal'

function isPlainObject(value: unknown): value is Record<string, unknown> {
  if (typeof value !== 'object' || value === null || Array.isArray(value)) return false
  const proto = Object.getPrototypeOf(value)
  return proto === Object.prototype || proto === null
}

function diffInto(
  before: unknown,
  after: unknown,
  path: Array<PathSegment>,
  out: Array<ObjectDiff>,
): void {
  if (Object.is(before, after) || deepEqual(before, after)) return
  if (isPlainObject(before) && isPlainObject(after)) {
    for (const key of Object.keys(before)) {
      if (!Object.hasOwn(after, key))
        out.push({ op: 'removed', path: [...path, key], oldValue: before[key] })
      else diffInto(before[key], after[key], [...path, key], out)
    }
    for (const key of Object.keys(after)) {
      if (!Object.hasOwn(before, key))
        out.push({ op: 'added', path: [...path, key], value: after[key] })
    }
    return
  }
  if (Array.isArray(before) && Array.isArray(after)) {
    const removed: Array<number> = []
    for (let i = 0; i < Math.max(before.length, after.length); i++) {
      if (i >= after.length) removed.push(i)
      else if (i >= before.length) out.push({ op: 'added', path: [...path, i], value: after[i] })
      else diffInto(before[i], after[i], [...path, i], out)
    }
    // Descending so splicing during apply never shifts pending indices.
    for (const i of removed.reverse()) {
      out.push({ op: 'removed', path: [...path, i], oldValue: before[i] })
    }
    return
  }
  // Different types, class instances, functions…: replace wholesale.
  out.push({ op: 'changed', path, oldValue: before, value: after })
}

/**
 * Computes structural differences between two values.
 *
 * Plain objects recurse by key, arrays compare index-wise (no move
 * detection), everything else replaces wholesale on `Object.is`
 * inequality (class instances included).
 *
 * @param before Original value.
 * @param after New value.
 * @example
 * ```ts
 * diffObjects({ a: 1 }, { a: 2 }) // [{ op: 'changed', path: ['a'], ... }]
 * ```
 */
export function diffObjects(before: unknown, after: unknown): Array<ObjectDiff> {
  const out: Array<ObjectDiff> = []
  diffInto(before, after, [], out)
  return out
}

function cloneValue(value: unknown): unknown {
  if (Array.isArray(value)) return value.map(cloneValue)
  if (isPlainObject(value)) {
    const out: Record<string, unknown> = {}
    for (const key of Object.keys(value)) out[key] = cloneValue(value[key])
    return out
  }
  return value
}

/**
 * Applies ops (as produced by `diffObjects`) onto a structural clone.
 *
 * @param target Base value (never mutated).
 * @param ops Operations to apply in order.
 * @returns The rebuilt value.
 * @example
 * ```ts
 * applyPatch({ a: 1 }, diffObjects({ a: 1 }, { a: 2 })) // { a: 2 }
 * ```
 */
export function applyPatch<T>(target: T, ops: Array<ObjectDiff>): T {
  let root: unknown = cloneValue(target)
  for (const op of ops) {
    if (op.path.length === 0) {
      root = op.op === 'removed' ? undefined : op.value
      continue
    }
    let parent: unknown = root
    for (const segment of op.path.slice(0, -1)) {
      parent = (parent as Record<string | number, unknown>)[segment]
    }
    const container = parent as Record<string | number, unknown>
    const key = op.path[op.path.length - 1]
    if (op.op === 'removed') {
      if (Array.isArray(container)) container.splice(key as number, 1)
      else Reflect.deleteProperty(container, key)
    } else {
      container[key] = op.value
    }
  }
  return root as T
}

function splitLines(text: string): Array<string> {
  return text === '' ? [] : text.split('\n')
}

/**
 * Line diff via longest-common-subsequence, emitted as a forward
 * edit script (`unchanged` keeps the apply cursor aligned).
 *
 * @param before Original text.
 * @param after New text.
 * @example
 * ```ts
 * diffLines('a\nb', 'a\nc') // [unchanged a, removed b@1, added c@1]
 * ```
 */
export function diffLines(before: string, after: string): Array<LineDiff> {
  const a = splitLines(before)
  const b = splitLines(after)
  const dp: Array<Array<number>> = Array.from({ length: a.length + 1 }, () =>
    new Array<number>(b.length + 1).fill(0),
  )
  for (let i = a.length - 1; i >= 0; i--) {
    for (let j = b.length - 1; j >= 0; j--) {
      dp[i][j] = a[i] === b[j] ? dp[i + 1][j + 1] + 1 : Math.max(dp[i + 1][j], dp[i][j + 1])
    }
  }
  const ops: Array<LineDiff> = []
  let i = 0
  let j = 0
  while (i < a.length && j < b.length) {
    if (a[i] === b[j]) {
      ops.push({ op: 'unchanged', line: a[i] })
      i++
      j++
    } else if (dp[i + 1][j] >= dp[i][j + 1]) {
      ops.push({ op: 'removed', line: a[i], index: i })
      i++
    } else {
      ops.push({ op: 'added', line: b[j], index: j })
      j++
    }
  }
  while (i < a.length) {
    ops.push({ op: 'removed', line: a[i], index: i })
    i++
  }
  while (j < b.length) {
    ops.push({ op: 'added', line: b[j], index: j })
    j++
  }
  return ops
}

/**
 * Rebuilds text by walking `before` lines with an op script.
 *
 * @param lines Original lines.
 * @param ops Script from `diffLines` (order matters, indices ignored).
 * @throws {Error} When a `removed`/`unchanged` line mismatches.
 * @example
 * ```ts
 * applyLinePatch(['a', 'b'], diffLines('a\nb', 'a\nc')) // ['a', 'c']
 * ```
 */
export function applyLinePatch(lines: Array<string>, ops: Array<LineDiff>): Array<string> {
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
