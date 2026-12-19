import type { JsonPatchOp } from './types.js'
import { deepEqual } from '@useful-libs/deep-equal'

function isPlainObject(value: unknown): value is Record<string, unknown> {
  if (typeof value !== 'object' || value === null || Array.isArray(value)) return false
  const proto = Object.getPrototypeOf(value)
  return proto === Object.prototype || proto === null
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

/** Splits a JSON Pointer (RFC 6901) into unescaped segments. */
function parsePointer(pointer: string): Array<string> {
  if (pointer === '') return []
  if (!pointer.startsWith('/')) throw new Error(`Invalid JSON pointer: "${pointer}"`)
  return pointer
    .slice(1)
    .split('/')
    .map(segment => segment.replace(/~1/g, '/').replace(/~0/g, '~'))
}

function arrayIndex(segment: string, length: number, append: boolean): number {
  if (append && segment === '-') return length
  if (!/^(0|[1-9]\d*)$/.test(segment)) {
    throw new Error(`Invalid array index: "${segment}"`)
  }
  const index = Number(segment)
  if (index > length || (index === length && !append)) {
    throw new Error(`Array index out of bounds: "${segment}"`)
  }
  return index
}

function resolveParent(
  root: unknown,
  segments: Array<string>,
  op: string,
): { parent: unknown; key: string } {
  let parent: unknown = root
  for (const segment of segments.slice(0, -1)) {
    parent = (parent as Record<string, unknown>)[segment]
    if (parent === undefined || parent === null || typeof parent !== 'object') {
      throw new Error(`Cannot ${op} "${segments.join('/')}": missing parent`)
    }
  }
  return { parent, key: segments[segments.length - 1] }
}

function readAt(root: unknown, segments: Array<string>, what: string): unknown {
  let node: unknown = root
  for (const segment of segments) {
    if (node === undefined || node === null || typeof node !== 'object') {
      throw new Error(`Cannot ${what}: path does not exist`)
    }
    if (Array.isArray(node)) {
      const index = arrayIndex(segment, node.length, false)
      node = node[index]
    } else {
      if (!Object.hasOwn(node, segment)) throw new Error(`Cannot ${what}: path does not exist`)
      node = (node as Record<string, unknown>)[segment]
    }
  }
  return node
}

function removeAt(root: unknown, segments: Array<string>): unknown {
  if (segments.length === 0) return undefined
  const { parent, key } = resolveParent(root, segments, 'remove')
  if (Array.isArray(parent)) {
    const index = arrayIndex(key, parent.length, false)
    const [removed] = parent.splice(index, 1)
    return removed
  }
  if (!isPlainObject(parent) || !Object.hasOwn(parent, key)) {
    throw new Error(`Cannot remove: path does not exist`)
  }
  const removed = parent[key]
  Reflect.deleteProperty(parent, key)
  return removed
}

function addAt(root: unknown, segments: Array<string>, value: unknown): unknown {
  if (segments.length === 0) return cloneValue(value)
  const { parent, key } = resolveParent(root, segments, 'add')
  if (Array.isArray(parent)) {
    parent.splice(arrayIndex(key, parent.length, true), 0, cloneValue(value))
    return root
  }
  if (!isPlainObject(parent)) throw new Error(`Cannot add: parent is not an object`)
  parent[key] = cloneValue(value)
  return root
}

/**
 * Applies JSON Patch operations (RFC 6902) onto a structural clone.
 *
 * Supports `add` (objects, array insert, `-` append, root replace),
 * `remove`, `replace` (must exist), `move` (never into its own
 * descendant), `copy` and `test` (deep equality).
 *
 * @param target - Base document (never mutated).
 * @param patch - Operations applied in order.
 * @example
 * ```ts
 * applyJsonPatch({ a: 1 }, [{ op: 'add', path: '/b', value: 2 }])
 * // { a: 1, b: 2 }
 * ```
 */
export function applyJsonPatch<T>(target: T, patch: Array<JsonPatchOp>): T {
  let root: unknown = cloneValue(target)
  for (const op of patch) {
    switch (op.op) {
      case 'add':
        root = addAt(root, parsePointer(op.path), op.value)
        break
      case 'remove': {
        const segments = parsePointer(op.path)
        if (segments.length === 0) root = undefined
        else removeAt(root, segments)
        break
      }
      case 'replace': {
        readAt(root, parsePointer(op.path), 'replace')
        root = addAt(root, parsePointer(op.path), op.value)
        break
      }
      case 'move': {
        const from = parsePointer(op.from)
        const path = parsePointer(op.path)
        const fromStr = `/${from.join('/')}`
        const pathStr = `/${path.join('/')}`
        if (pathStr === fromStr || pathStr.startsWith(`${fromStr}/`)) {
          throw new Error(`Cannot move "${op.from}" into its own descendant "${op.path}"`)
        }
        const value = removeAt(root, from)
        root = addAt(root, path, value)
        break
      }
      case 'copy': {
        const value = readAt(root, parsePointer(op.from), 'copy')
        root = addAt(root, parsePointer(op.path), value)
        break
      }
      case 'test': {
        const actual = op.path === '' ? root : readAt(root, parsePointer(op.path), 'test')
        if (!deepEqual(actual, op.value)) {
          throw new Error(`Test failed at "${op.path}"`)
        }
        break
      }
    }
  }
  return root as T
}

/**
 * Applies a JSON Merge Patch (RFC 7386), returning a new value.
 *
 * Objects merge recursively (`null` deletes keys, arrays replace
 * wholesale); anything else replaces the target outright.
 *
 * @param target - Base document (never mutated).
 * @param patch - Merge patch.
 * @example
 * ```ts
 * applyMergePatch({ a: 'b', c: { d: 'e', f: 'g' } }, { a: 'z', c: { f: null } })
 * // { a: 'z', c: { d: 'e' } }
 * ```
 */
export function applyMergePatch<T>(target: T, patch: unknown): T {
  if (!isPlainObject(patch)) return cloneValue(patch) as T
  const base: Record<string, unknown> = isPlainObject(target) ? target : {}
  const out: Record<string, unknown> = {}
  for (const key of Object.keys(base)) {
    if (!Object.hasOwn(patch, key)) out[key] = cloneValue(base[key])
  }
  for (const key of Object.keys(patch)) {
    const value = (patch as Record<string, unknown>)[key]
    if (value === null) continue
    out[key] = applyMergePatch(Object.hasOwn(base, key) ? base[key] : undefined, value)
  }
  return out as T
}
