import type { TreeNode } from './tree.ts'

/** Nested literal accepted by `create`. */
interface TreeInput<T> {
  value: T
  children?: Array<TreeInput<T>>
}

/** Predicate over nodes for `find`/`findAll`. */
type TreePredicate<T> = (node: TreeNode<T>) => boolean

/** Value mapping for `map`. */
type TreeMapper<T, U> = (node: TreeNode<T>) => U

/** Visitor for `walk`. */
type TreeWalker<T> = (node: TreeNode<T>) => void

export type { TreeInput, TreePredicate, TreeMapper, TreeWalker }
