interface TrieNode {
  children: Map<string, TrieNode>
  end: boolean
}

function createNode(): TrieNode {
  return { children: new Map(), end: false }
}

/**
 * Prefix tree for exact lookup and autocomplete.
 *
 * Matching is exact (case-sensitive); text is iterated by code points,
 * so astral characters (emoji) work as single units.
 *
 * @example
 * ```ts
 * const trie = new Trie()
 * trie.insert('apple')
 * trie.has('app') // false
 * trie.startsWith('app') // ['apple']
 * ```
 */
export class Trie {
  private readonly root: TrieNode = createNode()
  private count = 0

  /** Number of stored words. */
  get size(): number {
    return this.count
  }

  /**
   * Inserts a word (no-op when already present).
   *
   * @param word - Word to store.
   */
  insert(word: string): void {
    let node = this.root
    for (const char of word) {
      let next = node.children.get(char)
      if (!next) {
        next = createNode()
        node.children.set(char, next)
      }
      node = next
    }
    if (!node.end) {
      node.end = true
      this.count++
    }
  }

  /**
   * Checks whether an exact word is stored.
   *
   * @param word - Word to look up.
   */
  has(word: string): boolean {
    return this.find(word)?.end === true
  }

  /**
   * Removes a word, pruning orphaned nodes.
   *
   * @param word - Word to remove.
   * @returns Whether the word was stored.
   */
  delete(word: string): boolean {
    const stack: Array<{ parent: TrieNode; char: string }> = []
    let node = this.root
    for (const char of word) {
      const next = node.children.get(char)
      if (!next) return false
      stack.push({ parent: node, char })
      node = next
    }
    if (!node.end) return false
    node.end = false
    this.count--
    for (let i = stack.length - 1; i >= 0; i--) {
      const { parent, char } = stack[i]
      const child = parent.children.get(char)!
      if (child.end || child.children.size > 0) break
      parent.children.delete(char)
    }
    return true
  }

  /**
   * Returns stored words starting with a prefix, sorted alphabetically.
   *
   * @param prefix - Prefix to complete.
   * @param limit - Max results (`Infinity` by default).
   */
  startsWith(prefix: string, limit: number = Infinity): Array<string> {
    const node = this.find(prefix)
    if (!node) return []
    const out: Array<string> = []
    const visit = (current: TrieNode, rest: string): void => {
      if (current.end) out.push(prefix + rest)
      for (const [char, child] of [...current.children].sort(([a], [b]) => (a < b ? -1 : 1))) {
        visit(child, rest + char)
      }
    }
    visit(node, '')
    return out.slice(0, limit)
  }

  /** Removes all stored words. */
  clear(): void {
    this.root.children.clear()
    this.root.end = false
    this.count = 0
  }

  private find(word: string): TrieNode | undefined {
    let node: TrieNode | undefined = this.root
    for (const char of word) {
      node = node?.children.get(char)
      if (!node) return undefined
    }
    return node
  }
}
