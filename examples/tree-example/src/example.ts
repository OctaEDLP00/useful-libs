import {
  createNode,
  createTree,
  findNode,
  getAncestors,
  getDescendants,
  getParent,
  getPath,
  mapTree,
  walkTree,
} from '@useful-libs/tree'

console.log('╔════════════════════════════════════╗')
console.log('║   @useful-libs/tree - traversal     ║')
console.log('╚════════════════════════════════════╝\n')

const root = createTree({
  value: 'root',
  children: [
    {
      value: 'src',
      children: [{ value: 'index.ts' }, { value: 'utils.ts' }],
    },
    {
      value: 'docs',
      children: [{ value: 'guide.md' }],
    },
    { value: 'README.md' },
  ],
})

console.log('— Structure —')
console.log('  root.isRoot()                    =>', root.isRoot())
console.log(
  '  direct children                  =>',
  JSON.stringify(root.children.map(child => child.value)),
)

console.log('\n— Traversal —')
const visited: Array<string> = []
walkTree(root, node => visited.push(node.value))
console.log('  walkTree (pre-order)             =>', JSON.stringify(visited))

const indexed = findNode(root, node => node.value === 'utils.ts')
console.log('  findNode("utils.ts")             =>', indexed?.value)

console.log('\n— Relationships —')
if (indexed) {
  console.log('  getParent(...)                   =>', getParent(indexed)?.value)
  console.log(
    '  getAncestors(...)                =>',
    JSON.stringify(getAncestors(indexed).map(node => node.value)),
  )
  console.log(
    '  getPath(...)                     =>',
    JSON.stringify(getPath(indexed).map(node => node.value)),
  )
}
console.log('  getDescendants(root).length      =>', getDescendants(root).length)

console.log('\n— mapTree —')
const depth = mapTree(root, node => getAncestors(node).length)
console.log(
  '  depth per node                   =>',
  JSON.stringify(depth.children.map(child => child.value)),
)

console.log('\n— Manual nodes —')
const parent = createNode('parent')
parent.add(createNode('child'))
console.log('  parent.hasChildren()             =>', parent.hasChildren())
console.log('  child.isLeaf()                   =>', parent.children[0].isLeaf())
