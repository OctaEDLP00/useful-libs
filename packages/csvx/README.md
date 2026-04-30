# csvx 📄✨

A lightweight collection of CSV utilities for Node.js and the browser. Includes a simple parser, a serializer, a `CSVTable` helper class and readers for both browser `File` objects and Node.js file paths.

<details>
<summary>Quick navigation 🔎</summary>

- [Installation](#installation)
- [Quick Start](#quick-start)
- [API Reference](#api-reference)
  - [CSVParser](#csvparser)
  - [CSVSerializer](#csvserializer)
  - [CSVTable](#csvtable)
  - [BrowserCSVReader](#browservsreader)
  - [NodeCSVReader](#nodecsvreader)
- [Types](#types)
- [Examples](#examples)
- [Notes & Limitations](#notes--limitations)
- [Contributing](#contributing)
- [License](#license)

</details>

## 🚀 Installation <a id="installation"></a>

Install via your package manager:

```bash
# npm
npm install @useful-libs/csvx

# pnpm
pnpm add @useful-libs/csvx

# yarn
yarn add @useful-libs/csvx
```

## ⚡ Quick Start <a id="quick-start"></a>

Import the main exports and use them:

```js
import {
  CSVParser,
  CSVSerializer,
  CSVTable,
  BrowserCSVReader,
  NodeCSVReader,
} from '@useful-libs/csvx'

// Parse a CSV string
const rows = CSVParser.parse('name,age\nAlice,30\nBob,25')

// Create a table
const table = new CSVTable(rows)

// Transform and serialize
const adults = table.filter(r => Number(r.age) >= 18)
console.log(adults.toCSV())
```

## 📚 API Reference <a id="api-reference"></a>

This section documents the public API: classes, static helpers and reader utilities. All functions/classes are available in JavaScript and have TypeScript declarations included in the package.

### CSVParser 🔧 <a id="csvparser"></a>

Static helper to parse CSV text into an array of rows.

Signature
- `CSVParser.parse(text: string): CSVRow[]`

Parameters
- `text` (string): CSV content. CRLF and CR are normalized to LF internally.

Returns
- `CSVRow[]` — Array of rows represented as objects keyed by header names.

Example:
```js
const rows = CSVParser.parse('id,name\n1,Alice\n2,Bob')
```

### CSVSerializer ✍️ <a id="csvserializer"></a>

Static helper to convert an array of rows into CSV text.

Signature
- `CSVSerializer.stringify(rows: CSVRow[]): string`

Parameters
- `rows` (CSVRow[]): Array of row objects. Keys from the first object are used as the header order.

Returns
- `string` — CSV formatted string.

Example:
```js
const csv = CSVSerializer.stringify([{ id: '1', name: 'Alice' }, { id: '2', name: 'Bob' }])
```

### CSVTable 🧾 <a id="csvtable"></a>

A convenience class to manipulate CSV rows in an immutable style (methods return new `CSVTable` instances).

Type signature (simplified)
- `class CSVTable<T extends CSVRow = CSVRow>`

Constructor
- `new CSVTable(rows: T[])`

Static
- `static fromCSV<T extends CSVRow = CSVRow>(text: string): CSVTable<T>`

Instance methods
- `toCSV(): string` — Serialize rows to CSV.
- `toJSON(): T[]` — Return underlying rows array.
- `map(fn: (row: T) => T): CSVTable<T>` — Map rows returning a new `CSVTable`.
- `filter(fn: (row: T) => boolean): CSVTable<T>` — Filter rows returning a new `CSVTable`.
- `sum(field: keyof T): number` — Sum numeric values of a field (uses `Number()` conversion).

Return type examples
- `CSVTable.fromCSV(text)` → `CSVTable<CSVRow>`
- `table.toJSON()` → `CSVRow[]`
- `table.sum('amount')` → `number`

### BrowserCSVReader 🧩 <a id="browservsreader"></a>

Read a `File` (from an `<input type="file">`) and parse to `CSVTable`.

Signature
- `BrowserCSVReader.read(file: File): Promise<CSVTable>`

Parameters
- `file` (File): Browser File object.

Returns
- `Promise<CSVTable>` resolving to a `CSVTable` parsed from the file content.

Example usage
```js
const input = document.querySelector('input[type=file]')
input.addEventListener('change', async (e) => {
  const file = e.target.files[0]
  const table = await BrowserCSVReader.read(file)
  console.log(table.toJSON())
})
```

### NodeCSVReader 🧰 <a id="nodecsvreader"></a>

Read a CSV file path in Node.js and return a `CSVTable`.

Signature
- `NodeCSVReader.read(path: string): Promise<CSVTable>`

Parameters
- `path` (string): File system path to the CSV file.

Returns
- `Promise<CSVTable>` resolving to a `CSVTable`.

Example (Node)
```js
import { NodeCSVReader } from '@useful-libs/csvx'

const table = await NodeCSVReader.read('./data/users.csv')
console.log(table.toJSON())
```

## 🧭 Types (detailed) <a id="types"></a>

This package includes TypeScript declaration files. Below are the most relevant public types derived from `src/core/types.d.ts` and the API surface.

### Core types

| Type name | Definition | Description |
|---|---:|---|
| `CSVRow` | `type CSVRow = Record<string, string>` | A CSV row represented as an object mapping header → cell value (strings) |
| `CSVTable<T extends CSVRow>` | `class CSVTable<T>` | Generic table wrapper around `T[]` rows with helpers |

### CSVTable method signatures (explicit)

| Method | Signature |
|---|---|
| `constructor` | `new CSVTable<T extends CSVRow = CSVRow>(rows: T[])` |
| `static fromCSV` | `static fromCSV<T extends CSVRow = CSVRow>(text: string): CSVTable<T>` |
| `toCSV` | `toCSV(): string` |
| `toJSON` | `toJSON(): T[]` |
| `map` | `map(fn: (row: T) => T): CSVTable<T>` |
| `filter` | `filter(fn: (row: T) => boolean): CSVTable<T>` |
| `sum` | `sum(field: keyof T): number` |

### Reader signatures

| Export | Signature |
|---|---|
| `BrowserCSVReader.read` | `read(file: File): Promise<CSVTable>` |
| `NodeCSVReader.read` | `read(path: string): Promise<CSVTable>` |

## 🧪 Examples <a id="examples"></a>

Parsing, transforming, and serializing:
```js
import { CSVParser, CSVSerializer } from '@useful-libs/csvx'

const csvText = 'id,name,age\n1,Alice,30\n2,Bob,25'
const rows = CSVParser.parse(csvText)

const increased = rows.map(r => ({ ...r, age: String(Number(r.age) + 1) }))
const out = CSVSerializer.stringify(increased)
console.log(out)
```

Using `CSVTable`:
```js
import { CSVTable } from '@useful-libs/csvx'

const table = CSVTable.fromCSV('name,salary\nAlice,1000\nBob,1500')
const total = table.filter(r => Number(r.salary) > 0).sum('salary')
console.log(total) // 2500
```

<a id="notes--limitations"></a>
## ❗ Notes & Limitations

> [!NOTE]
> The parser and serializer are intentionally minimal and fast. They assume comma (`','`) as the separator and do not implement comprehensive RFC4180 features such as nested quoted fields with embedded newlines or complex escaping.

> [!CAUTION]
> `CSVSerializer.stringify` uses the keys of the *first* object to determine header order. If row objects have different keys or inconsistent ordering, the output columns may not be stable.

> [!TIP]
> For large or complex CSVs (complex quoting, streaming, huge files), consider robust libraries like `csv-parse`, `papaparse` (browser) or streaming solutions.

## 🤝 Contributing <a id="contributing"></a>

Contributions are welcome! If you plan to improve parser robustness or add features:
1. Fork the repo and create a branch.
2. Add tests covering the new behavior.
3. Open a PR with a clear description of changes.

Please keep changes focused and add tests for parsing edge cases when applicable.

## 📝 License <a id="license"></a>

MIT
