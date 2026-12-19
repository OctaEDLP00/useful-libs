# @useful-libs/graph

Tiny directed graph with DFS/BFS traversal and Dijkstra shortest paths. Nodes compare by identity; edges never imply the reverse direction. Zero dependencies.

## Install

```bash
npm install @useful-libs/graph
pnpm add @useful-libs/graph
```

## Usage

```ts
import { Graph } from '@useful-libs/graph'

const g = new Graph<string>()
g.addEdge('A', 'B', 2)
g.bfs('A') // ['A', 'B']
g.shortestPath('A', 'B') // { path: ['A', 'B'], distance: 2 }
```

## API

| Member | Signature | Description |
|---|---|---|
| `addNode` | `(node: T) => this` | Adds a node (no-op when present). |
| `addEdge` | `(from: T, to: T, weight?: number) => this` | Directed edge, auto-adds endpoints (default weight `1`; `RangeError` on negative). |
| `hasNode` / `hasEdge` | `(…) => boolean` | Presence checks. |
| `neighbors` | `(node: T) => T[]` | Out-neighbors in insertion order (`[]` when unknown). |
| `dfs` / `bfs` | `(start: T) => T[]` | Visit order, start first (`[]` when unknown). |
| `shortestPath` | `(from: T, to: T) => PathResult<T> \| null` | Dijkstra (O(V²)); `null` when unreachable. |
| `size` | `number` | Node count. |

### `PathResult<T>`

`{ path: T[]; distance: number }`

## License

MIT
