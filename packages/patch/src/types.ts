/** JSON Pointer path segments after `~0`/`~1` unescaping. */
type PointerSegment = string

/** One JSON Patch operation (RFC 6902). */
type JsonPatchOp =
  | { op: 'add'; path: string; value: unknown }
  | { op: 'remove'; path: string }
  | { op: 'replace'; path: string; value: unknown }
  | { op: 'move'; from: string; path: string }
  | { op: 'copy'; from: string; path: string }
  | { op: 'test'; path: string; value: unknown }

export type { PointerSegment, JsonPatchOp }
