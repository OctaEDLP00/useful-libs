# @useful-libs/tree

Tiny generic tree utilities: navigation, traversal, search and transformation. Domain-agnostic — the structure belongs to `TreeNode`, your data stays untouched in `value`. Zero dependencies.

## Install

```bash
npm install @useful-libs/tree
pnpm add @useful-libs/tree
```

## Usage

```ts
import { tree } from '@useful-libs/tree'

const root = tree.node('root')
const child = tree.node('child')
root.add(child)

tree.find(root, n => n.value === 'child') // child
tree.path(child) // [root, child]
tree.map(root, n => n.value.length) // TreeNode<number>
```

## API

| Export | Signature | Description |
|---|---|---|
| `TreeNode` | `class TreeNode<T>` | Node with `value`, `parent`, `children`, `add`/`remove`/`find`, `isRoot`/`isLeaf`/`hasChildren`. |
| `tree.node` | `(value: T) => TreeNode<T>` | Creates a bare node. |
| `tree.create` | `(input: TreeInput<T>) => TreeNode<T>` | Builds nested literals with wired parents. |
| `tree.find` | `(root, predicate) => TreeNode<T> \| undefined` | First match, depth-first. |
| `tree.findAll` | `(root, predicate) => TreeNode<T>[]` | Every match, depth-first. |
| `tree.children` | `(node) => TreeNode<T>[]` | Direct children. |
| `tree.parent` | `(node) => TreeNode<T> \| undefined` | Direct parent (`undefined` for roots). |
| `tree.ancestors` | `(node) => TreeNode<T>[]` | Ancestors root-first (excluding self). |
| `tree.descendants` | `(node) => TreeNode<T>[]` | Descendants depth-first (excluding self). |
| `tree.path` | `(node) => TreeNode<T>[]` | Root-to-node path, inclusive. |
| `tree.walk` | `(node, callback) => void` | Depth-first pre-order visit. |
| `tree.map` | `(node, mapper) => TreeNode<U>` | Rebuilds structure with mapped values. |

Standalone functions (`createNode`, `findNode`, …) are also exported; the `tree` namespace groups them. `add` detaches from previous parents (a node never has two parents); identity is the instance, not the value.

### Types

`TreeInput<T>`, `TreePredicate<T>`, `TreeMapper<T, U>`, `TreeWalker<T>`.

## License

MIT
