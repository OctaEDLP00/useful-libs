import { Graph } from '@useful-libs/graph'

console.log('╔════════════════════════════════════════╗')
console.log('║   @useful-libs/graph - directed graphs  ║')
console.log('╚════════════════════════════════════════╝\n')

const graph = new Graph<string>()
graph
  .addEdge('A', 'B', 4)
  .addEdge('A', 'C', 2)
  .addEdge('C', 'B', 1)
  .addEdge('B', 'D', 5)
  .addEdge('C', 'D', 8)
  .addEdge('D', 'E', 3)

console.log('— Structure —')
console.log('  nodes                            =>', JSON.stringify(['A', 'B', 'C', 'D', 'E']))
console.log('  size                             =>', graph.size)
console.log('  hasEdge("A", "B")                =>', graph.hasEdge('A', 'B'))
console.log('  hasEdge("B", "A")                =>', graph.hasEdge('B', 'A'))
console.log('  neighbors("A")                   =>', JSON.stringify(graph.neighbors('A')))

console.log('\n— Traversal —')
console.log('  bfs("A")                         =>', JSON.stringify(graph.bfs('A')))
console.log('  dfs("A")                         =>', JSON.stringify(graph.dfs('A')))

console.log('\n— Shortest path (weighted) —')
console.log('  shortestPath("A", "E")           =>', JSON.stringify(graph.shortestPath('A', 'E')))
console.log('  shortestPath("E", "A")           =>', JSON.stringify(graph.shortestPath('E', 'A')))

console.log('\n— Overwrite an edge —')
graph.addEdge('A', 'D', 20)
console.log('  shortestPath("A", "D")           =>', JSON.stringify(graph.shortestPath('A', 'D')))

console.log('\n— Invalid weight —')
try {
  graph.addEdge('A', 'Z', -1)
} catch (error) {
  console.log(
    '  addEdge(..., -1)                 =>',
    (error as Error).name + ':',
    (error as Error).message,
  )
}
