/** Path segments: object keys (strings) or array indices (numbers). */
type PathSegment = string | number

/** Single object difference. */
interface DiffPath {
  path: Array<PathSegment>
}

interface AddedDiff extends DiffPath {
  op: 'added'
  value: unknown
}

interface RemovedDiff extends DiffPath {
  op: 'removed'
  oldValue: unknown
}

interface ChangedDiff extends DiffPath {
  op: 'changed'
  value: unknown
  oldValue: unknown
}

type ObjectDiff = AddedDiff | RemovedDiff | ChangedDiff

/** Single line difference (`index` is old-text for `removed`, new-text for `added`). */
type LineDiff =
  { op: 'added' | 'removed'; line: string; index: number } | { op: 'unchanged'; line: string }

export type { PathSegment, ObjectDiff, LineDiff }
