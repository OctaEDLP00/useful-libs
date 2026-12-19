# @useful-libs/logic

Tiny boolean expression engine: tokenizer, parser and evaluator for `AND`/`OR`/`NOT`/`XOR` with variables. Zero dependencies.

## Install

```bash
npm install @useful-libs/logic
pnpm add @useful-libs/logic
```

## Usage

```ts
import { evaluate, parse } from '@useful-libs/logic'

evaluate('a AND (b OR NOT c)', { a: true, b: false, c: false }) // true
parse('a AND b') // { type: 'and', left: ..., right: ... }
```

Operators (case-insensitive keywords plus `&&`/`||`/`!`/`^` aliases), precedence `NOT > AND/NAND > XOR/XNOR > OR/NOR`, parentheses. Unknown variables and malformed input throw.

## API

| Export | Signature | Description |
|---|---|---|
| `evaluate` | `(expression: string, vars?: LogicVars) => boolean` | Parses and evaluates (`{}` by default). |
| `parse` | `(expression: string) => LogicNode` | AST: `literal` / `variable` / `not` / `and` / `or` / `xor` / `nand` / `nor` / `xnor`. |
| `LogicNode` / `LogicVars` | types | AST union (`LiteralNode`, `VariableNode`, `NotNode`, `BinaryNode`) and `Record<string, boolean>`. |

## License

MIT
