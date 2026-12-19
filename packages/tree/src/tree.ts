import type { TreeInput, TreeMapper, TreePredicate, TreeWalker } from './types.js'

/**
 * Generic tree node. The structure (parent/children) belongs to the
 * node; the domain data stays untouched inside `value`.
 *
 * Identity is the instance, not the value: two nodes may hold
 * identical values at different positions.
 *
 * @example
 * ```ts
 * const root = tree.node('root')
 * root.add(tree.node('child'))
 * root.find(n => n.value === 'child')
 * ```
 */
export class TreeNode<T> {
  /** Stored domain value. */
  value: T
  /** Direct parent (`undefined` for roots). */
  parent: TreeNode<T> | undefined = undefined
  /** Direct children. Mutate only through `add`/`remove`. */
  children: Array<TreeNode<T>> = []

  constructor(value: T) {
    this.value = value
  }

  /**
   * Appends a child, detaching it from any previous parent first
   * (a node never has two parents).
   *
   * @param child - Child to append.
   * @returns This node (chainable).
   */
  add(child: TreeNode<T>): this {
    child.parent?.remove(child)
    child.parent = this
    this.children.push(child)
    return this
  }

  /**
   * Detaches a direct child.
   *
   * @param child - Child to remove.
   * @returns Whether the child was present.
   */
  remove(child: TreeNode<T>): boolean {
    const index = this.children.indexOf(child)
    if (index < 0) return false
    this.children.splice(index, 1)
    child.parent = undefined
    return true
  }

  /** Whether this node has no parent. */
  isRoot(): boolean {
    return this.parent === undefined
  }

  /** Whether this node has no children. */
  isLeaf(): boolean {
    return !this.hasChildren()
  }

  /** Whether this node has at least one child. */
  hasChildren(): boolean {
    return this.children.length > 0
  }

  /**
   * Finds the first match depth-first from this node (inclusive).
   *
   * @param predicate - Match test.
   */
  find(predicate: TreePredicate<T>): TreeNode<T> | undefined {
    return findNode(this, predicate)
  }
}

/**
 * Creates a bare node.
 *
 * @param value - Domain value.
 */
export function createNode<T>(value: T): TreeNode<T> {
  return new TreeNode(value)
}

/**
 * Builds a tree from nested literals, wiring parents.
 *
 * @param input - `{ value, children? }` structure.
 */
export function createTree<T>(input: TreeInput<T>): TreeNode<T> {
  const node = new TreeNode(input.value)
  for (const child of input.children ?? []) node.add(createTree(child))
  return node
}

/**
 * Finds the first match depth-first from `root` (inclusive).
 *
 * @param root - Search start.
 * @param predicate - Match test.
 */
export function findNode<T>(
  root: TreeNode<T>,
  predicate: TreePredicate<T>,
): TreeNode<T> | undefined {
  if (predicate(root)) return root
  for (const child of root.children) {
    const found = findNode(child, predicate)
    if (found) return found
  }
  return undefined
}

/**
 * Finds every match depth-first from `root` (inclusive).
 *
 * @param root - Search start.
 * @param predicate - Match test.
 */
export function findAllNodes<T>(
  root: TreeNode<T>,
  predicate: TreePredicate<T>,
): Array<TreeNode<T>> {
  const out: Array<TreeNode<T>> = []
  walkTree(root, node => {
    if (predicate(node)) out.push(node)
  })
  return out
}

/**
 * Direct children of a node.
 *
 * @param node - Parent node.
 */
export function getChildren<T>(node: TreeNode<T>): Array<TreeNode<T>> {
  return node.children
}

/**
 * Direct parent of a node (`undefined` for roots).
 *
 * @param node - Child node.
 */
export function getParent<T>(node: TreeNode<T>): TreeNode<T> | undefined {
  return node.parent
}

/**
 * Ancestors from the root down to the direct parent.
 *
 * @param node - Descendant node.
 */
export function getAncestors<T>(node: TreeNode<T>): Array<TreeNode<T>> {
  const out: Array<TreeNode<T>> = []
  let current = node.parent
  while (current) {
    out.unshift(current)
    current = current.parent
  }
  return out
}

/**
 * Every descendant depth-first, excluding the node itself.
 *
 * @param node - Ancestor node.
 */
export function getDescendants<T>(node: TreeNode<T>): Array<TreeNode<T>> {
  const out: Array<TreeNode<T>> = []
  for (const child of node.children) {
    out.push(child, ...getDescendants(child))
  }
  return out
}

/**
 * Path from the root down to the node itself (inclusive).
 *
 * @param node - Target node.
 */
export function getPath<T>(node: TreeNode<T>): Array<TreeNode<T>> {
  return [...getAncestors(node), node]
}

/**
 * Visits a node and its descendants depth-first (pre-order).
 *
 * @param node - Traversal start (visited first).
 * @param callback - Visitor.
 */
export function walkTree<T>(node: TreeNode<T>, callback: TreeWalker<T>): void {
  callback(node)
  for (const child of node.children) walkTree(child, callback)
}

/**
 * Rebuilds the structure with mapped values (original untouched).
 *
 * @param node - Traversal start.
 * @param mapper - Value mapping.
 */
export function mapTree<T, U>(node: TreeNode<T>, mapper: TreeMapper<T, U>): TreeNode<U> {
  const mapped = new TreeNode(mapper(node))
  for (const child of node.children) mapped.add(mapTree(child, mapper))
  return mapped
}

/**
 * Namespace grouping the standalone tree functions.
 *
 * @example
 * ```ts
 * const root = tree.node('root')
 * tree.find(root, n => n.value === 'x')
 * ```
 */
export const tree = {
  node: createNode,
  create: createTree,
  find: findNode,
  findAll: findAllNodes,
  children: getChildren,
  parent: getParent,
  ancestors: getAncestors,
  descendants: getDescendants,
  path: getPath,
  walk: walkTree,
  map: mapTree,
}
