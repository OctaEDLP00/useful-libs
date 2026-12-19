# @useful-libs/trie

Tiny Trie (prefix tree) for exact lookup and autocomplete. Zero dependencies.

## Install

```bash
npm install @useful-libs/trie
pnpm add @useful-libs/trie
```

## Usage

```ts
import { Trie } from '@useful-libs/trie'

const trie = new Trie()
trie.insert('apple')
trie.has('app') // false
trie.startsWith('app') // ['apple']
```

## API

| Member | Signature | Description |
|---|---|---|
| `insert` | `(word: string) => void` | Stores a word (no-op when present). |
| `has` | `(word: string) => boolean` | Exact lookup. |
| `delete` | `(word: string) => boolean` | Removes a word, pruning orphaned nodes. |
| `startsWith` | `(prefix: string, limit?: number) => string[]` | Matching words, sorted alphabetically. |
| `size` | `number` | Stored word count. |
| `clear` | `() => void` | Removes all words. |

Matching is exact and case-sensitive; text iterates by code points (emoji-safe).

## License

MIT
