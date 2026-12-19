import type { PathResult } from './types.js'

/**
 * Tiny directed graph. Nodes compare by identity (`===`); edges are
 * directed (`A → B` never implies `B → A`).
 *
 * @example
 * ```ts
 * const g = new Graph<string>()
 * g.addEdge('A', 'B', 2)
 * g.shortestPath('A', 'B') // { path: ['A', 'B'], distance: 2 }
 * ```
 */
export class Graph<T> {
  private readonly adjacency = new Map<T, Map<T, number>>()

  /** Number of nodes. */
  get size(): number {
    return this.adjacency.size
  }

  /**
   * Adds a node (no-op when present).
   *
   * @param node - Node value.
   * @returns This graph (chainable).
   */
  addNode(node: T): this {
    if (!this.adjacency.has(node)) this.adjacency.set(node, new Map())
    return this
  }

  /**
   * Adds a directed edge, auto-adding missing endpoints.
   * Re-adding overwrites the weight.
   *
   * @param from - Edge source.
   * @param to - Edge target.
   * @param weight - Non-negative cost. @default 1
   * @throws {RangeError} On negative weights (Dijkstra requires `>= 0`).
   */
  addEdge(from: T, to: T, weight = 1): this {
    if (!Number.isFinite(weight) || weight < 0) {
      throw new RangeError(`Expected non-negative weight, got ${weight}`)
    }
    this.addNode(from)
    this.addNode(to)
    this.adjacency.get(from)?.set(to, weight)
    return this
  }

  /**
   * Checks node presence.
   *
   * @param node - Node value.
   */
  hasNode(node: T): boolean {
    return this.adjacency.has(node)
  }

  /**
   * Checks edge presence.
   *
   * @param from - Edge source.
   * @param to - Edge target.
   */
  hasEdge(from: T, to: T): boolean {
    return this.adjacency.get(from)?.has(to) === true
  }

  /**
   * Out-neighbors in insertion order.
   *
   * @param node - Source node (`[]` when unknown).
   */
  neighbors(node: T): Array<T> {
    return [...(this.adjacency.get(node)?.keys() ?? [])]
  }

  /**
   * Depth-first visit order from a start (`[]` when unknown).
   *
   * @param start - Traversal start (visited first).
   */
  dfs(start: T): Array<T> {
    if (!this.adjacency.has(start)) return []
    const seen = new Set<T>()
    const out: Array<T> = []
    const visit = (node: T): void => {
      if (seen.has(node)) return
      seen.add(node)
      out.push(node)
      for (const next of this.neighbors(node)) visit(next)
    }
    visit(start)
    return out
  }

  /**
   * Breadth-first visit order from a start (`[]` when unknown).
   *
   * @param start - Traversal start (visited first).
   */
  bfs(start: T): Array<T> {
    if (!this.adjacency.has(start)) return []
    const seen = new Set<T>([start])
    const out: Array<T> = []
    const queue: Array<T> = [start]
    while (queue.length > 0) {
      const node = queue.shift() as T
      out.push(node)
      for (const next of this.neighbors(node)) {
        if (!seen.has(next)) {
          seen.add(next)
          queue.push(next)
        }
      }
    }
    return out
  }

  /**
   * Cheapest path via Dijkstra (O(V²), no heap).
   *
   * @param from - Path start.
   * @param to - Path end.
   * @returns `{ path, distance }`, or `null` when unreachable.
   */
  shortestPath(from: T, to: T): PathResult<T> | null {
    if (!this.adjacency.has(from) || !this.adjacency.has(to)) return null
    if (from === to) return { path: [from], distance: 0 }
    const dist = new Map<T, number>([[from, 0]])
    const prev = new Map<T, T>()
    const done = new Set<T>()
    for (;;) {
      let current: T | undefined
      let best = Infinity
      for (const [node, d] of dist) {
        if (!done.has(node) && d < best) {
          best = d
          current = node
        }
      }
      if (current === undefined || best === Infinity) return null
      if (current === to) break
      done.add(current)
      for (const [next, weight] of this.adjacency.get(current) ?? []) {
        const alt = (dist.get(current) as number) + weight
        if (alt < (dist.get(next) ?? Infinity)) {
          dist.set(next, alt)
          prev.set(next, current)
        }
      }
    }
    const path: Array<T> = [to]
    let node: T = to
    while (node !== from) {
      const parent = prev.get(node)
      if (parent === undefined) return null
      path.unshift(parent)
      node = parent
    }
    return { path, distance: dist.get(to) as number }
  }
}
