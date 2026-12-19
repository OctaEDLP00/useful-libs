/** Shortest path result (`null` when unreachable). */
interface PathResult<T> {
  path: Array<T>
  distance: number
}

export type { PathResult }
