import { describe, it, expect } from 'vitest'
import { tree } from '../index.js'

// root
// └── A
//     ├── B
//     │   ├── D
//     │   └── E
//     └── C
function fixture() {
  const root = tree.node('root')
  const a = tree.node('A')
  const b = tree.node('B')
  const c = tree.node('C')
  const d = tree.node('D')
  const e = tree.node('E')
  root.add(a)
  a.add(b).add(c)
  b.add(d).add(e)
  return { root, a, b, c, d, e }
}

const values = (nodes: Array<{ value: string }>) => nodes.map(n => n.value)

describe('construction', () => {
  it('should create bare nodes', () => {
    const node = tree.node('x')
    expect(node.value).toBe('x')
    expect(node.parent).toBeUndefined()
    expect(node.children).toEqual([])
    expect(node.isRoot()).toBe(true)
    expect(node.isLeaf()).toBe(true)
    expect(node.hasChildren()).toBe(false)
  })

  it('should create nested trees with wired parents', () => {
    const root = tree.create({
      value: 'root',
      children: [{ value: 'A', children: [{ value: 'B' }] }],
    })
    expect(root.value).toBe('root')
    expect(root.children).toHaveLength(1)
    const [a] = root.children
    expect(a.parent).toBe(root)
    expect(a.children[0].parent).toBe(a)
    expect(values(tree.descendants(root))).toEqual(['A', 'B'])
  })

  it('should chain add() and detach from previous parents', () => {
    const p1 = tree.node('p1')
    const p2 = tree.node('p2')
    const child = tree.node('child')
    p1.add(child)
    expect(child.parent).toBe(p1)
    p2.add(child)
    expect(child.parent).toBe(p2)
    expect(p1.children).toHaveLength(0)
    expect(p2.children).toEqual([child])
  })

  it('should remove children and clear their parent', () => {
    const { root, a } = fixture()
    expect(root.remove(a)).toBe(true)
    expect(a.parent).toBeUndefined()
    expect(root.children).toHaveLength(0)
    expect(root.remove(a)).toBe(false)
  })
})

describe('navigation', () => {
  it('should read parent and children', () => {
    const { root, a, b } = fixture()
    expect(tree.parent(a)).toBe(root)
    expect(tree.parent(root)).toBeUndefined()
    expect(tree.children(a)).toEqual([b, a.children[1]])
  })

  it('should list ancestors root-first', () => {
    const { root, a, d } = fixture()
    expect(values(tree.ancestors(d))).toEqual(['root', 'A', 'B'])
    expect(values(tree.ancestors(a))).toEqual(['root'])
    expect(tree.ancestors(root)).toEqual([])
  })

  it('should list descendants depth-first', () => {
    const { a } = fixture()
    expect(values(tree.descendants(a))).toEqual(['B', 'D', 'E', 'C'])
  })

  it('should build root-to-node paths', () => {
    const { root, d } = fixture()
    expect(values(tree.path(d))).toEqual(['root', 'A', 'B', 'D'])
    expect(values(tree.path(root))).toEqual(['root'])
  })
})

describe('search', () => {
  it('should find first match or undefined', () => {
    const { root } = fixture()
    expect(tree.find(root, n => n.value === 'D')?.value).toBe('D')
    expect(tree.find(root, n => n.value === 'zzz')).toBeUndefined()
    expect(root.find(n => n.value === 'E')?.value).toBe('E')
  })

  it('should find all matches', () => {
    const { root } = fixture()
    const found = tree.findAll(root, n => n.value.length === 1 && n.value !== 'A')
    expect(values(found).sort()).toEqual(['B', 'C', 'D', 'E'])
  })
})

describe('traversal', () => {
  it('should walk depth-first including the start node', () => {
    const { a } = fixture()
    const seen: Array<string> = []
    tree.walk(a, n => void seen.push(n.value))
    expect(seen).toEqual(['A', 'B', 'D', 'E', 'C'])
  })
})

describe('transformation', () => {
  it('should map values preserving structure', () => {
    const { root, a } = fixture()
    const mapped = tree.map(root, n => n.value.toLowerCase())
    expect(mapped.value).toBe('root')
    expect(values(tree.descendants(mapped))).toEqual(['a', 'b', 'd', 'e', 'c'])
    // original untouched, new parents wired
    expect(values(tree.descendants(root))).toEqual(['A', 'B', 'D', 'E', 'C'])
    expect(mapped.children[0].parent).toBe(mapped)
    expect(a.parent).toBe(root)
  })
})
