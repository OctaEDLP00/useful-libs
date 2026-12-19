import { Trie } from '@useful-libs/trie'

console.log('╔══════════════════════════════════════════╗')
console.log('║   @useful-libs/trie - prefix tree        ║')
console.log('╚══════════════════════════════════════════╝\n')

const trie = new Trie()
for (const word of ['apple', 'app', 'application', 'banana', 'band']) {
  trie.insert(word)
}

console.log('— insert / has —')
console.log('  size        =>', trie.size)
console.log("  has('app')    =>", trie.has('app'))
console.log("  has('appl')   =>", trie.has('appl'))
console.log("  has('banana') =>", trie.has('banana'), '\n')

console.log('— startsWith —')
console.log("  startsWith('app')    =>", trie.startsWith('app'))
console.log("  startsWith('ban')    =>", trie.startsWith('ban'))
console.log("  startsWith('app', 2) =>", trie.startsWith('app', 2), '\n')

console.log('— delete —')
console.log("  delete('app') =>", trie.delete('app'))
console.log("  has('app')    =>", trie.has('app'))
console.log("  has('apple')  =>", trie.has('apple'))
console.log('  size          =>', trie.size)
