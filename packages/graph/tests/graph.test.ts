import { describe, it, expect } from 'vitest'
import { Graph } from '../index.js'

// A → B → D → E
// ↓
// C (leaf)
function fixture() {
  const g = new Graph<string>()
  g.addEdge('A', 'B')
  g.addEdge('A', 'C')
  g.addEdge('B', 'D')
  g.addEdge('D', 'E')
  return g
}

describe('Graph construction', () => {
  it('should add nodes and edges (auto-adding endpoints)', () => {
    const g = new Graph<string>()
    expect(g.size).toBe(0)
    g.addNode('A')
    g.addNode('A')
    expect(g.size).toBe(1)
    expect(g.hasNode('A')).toBe(true)
    expect(g.hasNode('zzz')).toBe(false)
    g.addEdge('A', 'B')
    expect(g.hasNode('B')).toBe(true)
    expect(g.hasEdge('A', 'B')).toBe(true)
    expect(g.hasEdge('B', 'A')).toBe(false)
    expect(g.neighbors('A')).toEqual(['B'])
    expect(g.neighbors('zzz')).toEqual([])
  })

  it('should stay directed', () => {
    const g = fixture()
    expect(g.hasEdge('B', 'A')).toBe(false)
    expect(g.shortestPath('D', 'B')).toBeNull()
  })

  it('should reject negative weights', () => {
    const g = new Graph<string>()
    expect(() => g.addEdge('A', 'B', -1)).toThrow(RangeError)
  })
})

describe('traversal', () => {
  it('should visit depth-first', () => {
    expect(fixture().dfs('A')).toEqual(['A', 'B', 'D', 'E', 'C'])
  })

  it('should visit breadth-first', () => {
    expect(fixture().bfs('A')).toEqual(['A', 'B', 'C', 'D', 'E'])
  })

  it('should return empty for unknown starts', () => {
    const g = fixture()
    expect(g.dfs('zzz')).toEqual([])
    expect(g.bfs('zzz')).toEqual([])
  })
})

describe('shortestPath', () => {
  it('should return path and distance', () => {
    const found = fixture().shortestPath('A', 'E')
    expect(found).toEqual({ path: ['A', 'B', 'D', 'E'], distance: 3 })
  })

  it('should prefer cheaper weighted paths', () => {
    const g = new Graph<string>()
    g.addEdge('X', 'Y', 1)
    g.addEdge('Y', 'Z', 1)
    g.addEdge('X', 'Z', 10)
    expect(g.shortestPath('X', 'Z')).toEqual({ path: ['X', 'Y', 'Z'], distance: 2 })
  })

  it('should handle trivial and unreachable cases', () => {
    const g = fixture()
    expect(g.shortestPath('A', 'A')).toEqual({ path: ['A'], distance: 0 })
    expect(g.shortestPath('C', 'E')).toBeNull()
    expect(g.shortestPath('zzz', 'A')).toBeNull()
  })
})
