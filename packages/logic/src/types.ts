/** Literal boolean node. */
interface LiteralNode {
  type: 'literal'
  value: boolean
}

/** Variable reference node. */
interface VariableNode {
  type: 'variable'
  name: string
}

/** Negation node. */
interface NotNode {
  type: 'not'
  operand: LogicNode
}

/** Binary operation node. */
interface BinaryNode {
  type: 'and' | 'or' | 'xor' | 'nand' | 'nor' | 'xnor'
  left: LogicNode
  right: LogicNode
}

/** Parsed boolean expression. */
type LogicNode = LiteralNode | VariableNode | NotNode | BinaryNode

/** Variable values for `evaluate`. */
type LogicVars = Record<string, boolean>

export type { LiteralNode, VariableNode, NotNode, BinaryNode, LogicNode, LogicVars }
