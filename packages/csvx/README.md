# @useful-libs/csvx 📄✨

A lightweight collection of CSV utilities for Node.js and the browser. Includes a simple parser, a serializer, a `CSVTable` helper class and readers for both browser `File` objects and Node.js file paths.

<details>
<summary>Quick navigation 🔎</summary>

- [Installation](#installation)
- [Quick Start](#quick-start)
- [API Reference](#api-reference)
  - [CSVParser](#csvparser)
  - [CSVSerializer](#csvserializer)
  - [CSVTable](#csvtable)
  - [parseAsync](#parseasync)
  - [BrowserCSVReader](#browservsreader)
  - [NodeCSVReader](#nodecsvreader)
  - [NodeStreamCSVReader](#nodestreamcsvreader)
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
} from '@useful-libs/csvx'

// Node.js only — separate entry so browser bundles stay free of `node:fs`
import { NodeCSVReader, NodeStreamCSVReader } from '@useful-libs/csvx/node'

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

Static helper to parse CSV text into an array of rows. Handles quoted fields: commas, doubled quotes (`""`) and newlines inside double-quoted fields are supported.

Signature
- `CSVParser.parse(text: string): CSVRow[]`

Parameters
- `text` (string): CSV content. CRLF and CR are normalized to LF internally. Empty/whitespace-only text returns `[]`.

Returns
- `CSVRow[]` — Array of rows represented as objects keyed by header names. Missing values are filled with `''`.

Example:
```js
const rows = CSVParser.parse('id,name\n1,Alice\n2,Bob')
```

### CSVSerializer ✍️ <a id="csvserializer"></a>

Static helper to convert an array of rows into CSV text.

Signature
- `CSVSerializer.stringify(rows: CSVRow[]): string`

Parameters
- `rows` (CSVRow[]): Array of row objects. Keys from the first object are used as the header order. Empty array returns `''`.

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
- `toTable(options?: ToTableOptions): string` — Serialize rows to an HTML `<table>` string (headers/cells escaped by default; `caption`, `tableClass`, `header`, `escape` options). Ready for `innerHTML` in the browser. Returns `'<table></table>'` when empty.
- `map(fn: (row: T) => T): CSVTable<T>` — Map rows returning a new `CSVTable`.
- `filter(fn: (row: T) => boolean): CSVTable<T>` — Filter rows returning a new `CSVTable`.
- `addition(field: keyof T): number` — Sum numeric values of a field (uses `Number()` conversion, missing values count as `0`).
- `substraction(field: keyof T): number` — Subtract numeric values of a field starting from `0` (missing values count as `0`).
- `multiplication(field: keyof T): number` — Multiply numeric values of a field starting from `0` (missing values count as `0`).
- `division(field: keyof T): number` — Divide starting from `0` by each numeric field value. Throws `Division by zero for field: <name>` when a value is `0`.

Return type examples
- `CSVTable.fromCSV(text)` → `CSVTable<CSVRow>`
- `table.toJSON()` → `CSVRow[]`
- `table.addition('age')` → `number`

### parseAsync ⏳ <a id="parseasync"></a>

Async wrapper that parses CSV text. Unlike `CSVParser.parse`, it supports a custom `delimiter` and `trim` / `skipEmpty` options, but does not handle quoted fields.

Signature
- `parseAsync(text: string, options?: ParseAsyncOptions): Promise<CSVRow[]>`

Parameters
- `text` (string): CSV content.
- `options` (ParseAsyncOptions): `{ delimiter?: string; trim?: boolean; skipEmpty?: boolean }` — defaults: `delimiter: ','`, `trim: true`, `skipEmpty: true`.

Returns
- `Promise<CSVRow[]>` resolving to an array of rows.

Example:
```js
import { parseAsync } from '@useful-libs/csvx'

const rows = await parseAsync('a;b\n1;2', { delimiter: ';' })
```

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

> [!NOTE]
> `NodeCSVReader` and `NodeStreamCSVReader` are Node.js-only (they use `node:fs`).
> Import them from the `@useful-libs/csvx/node` subpath — the main entry is
> browser-safe and never pulls `node:fs` into client bundles.

Read a CSV file path in Node.js and return a `CSVTable`.

Signature
- `NodeCSVReader.read(path: string): Promise<CSVTable>`

Parameters
- `path` (string): File system path to the CSV file.

Returns
- `Promise<CSVTable>` resolving to a `CSVTable`.

Example (Node)
```js
import { NodeCSVReader } from '@useful-libs/csvx/node'

const table = await NodeCSVReader.read('./data/users.csv')
console.log(table.toJSON())
```

### NodeStreamCSVReader 🌊 <a id="nodestreamcsvreader"></a>

> [!NOTE]
> Node.js-only. Import from `@useful-libs/csvx/node`. Streams the file so large CSVs are read without loading the whole file into memory.

Signatures
- `NodeStreamCSVReader.read(path: PathLike, options?: StreamOptions): AsyncIterable<CSVRow>`
- `NodeStreamCSVReader.readAll(path: PathLike, options?: StreamOptions): Promise<CSVRow[]>`

Parameters
- `path` (PathLike): File system path to the CSV file.
- `options` (StreamOptions): `{ delimiter?: string; trim?: boolean; skipEmpty?: boolean; encoding?: BufferEncoding }` — defaults: `delimiter: ','`, `trim: true`, `encoding: 'utf-8'`. Blank lines are always skipped.

Example (Node)
```js
import { NodeStreamCSVReader } from '@useful-libs/csvx/node'

for await (const row of NodeStreamCSVReader.read('./data/users.csv')) {
  console.log(row.name)
}

const all = await NodeStreamCSVReader.readAll('./data/users.csv')
```

## 🧭 Types (detailed) <a id="types"></a>

This package includes TypeScript declaration files. Below are the most relevant public types derived from `src/core/types.d.ts` and the API surface.

### Core types

| Type name | Definition | Description |
|---|---|---|
| `CSVRow` | `type CSVRow = Record<string, string>` | A CSV row represented as an object mapping header → cell value (strings) |
| `CSVTable<T extends CSVRow>` | `class CSVTable<T>` | Generic table wrapper around `T[]` rows with helpers |
| `ToTableOptions` | `{ caption?: string; tableClass?: string; header?: boolean; escape?: boolean }` | Options for `CSVTable.toTable` (`header`/`escape` default to `true`) |
| `ParseAsyncOptions` | `{ delimiter?: string; trim?: boolean; skipEmpty?: boolean }` | Options for `parseAsync` |
| `StreamOptions` | `ParseAsyncOptions & { encoding?: BufferEncoding }` | Options for `NodeStreamCSVReader` |

### CSVTable method signatures (explicit)

| Method | Signature |
|---|---|
| `constructor` | `new CSVTable<T extends CSVRow = CSVRow>(rows: T[])` |
| `static fromCSV` | `static fromCSV<T extends CSVRow = CSVRow>(text: string): CSVTable<T>` |
| `toCSV` | `toCSV(): string` |
| `toJSON` | `toJSON(): T[]` |
| `toTable` | `toTable(options?: ToTableOptions): string` |
| `map` | `map(fn: (row: T) => T): CSVTable<T>` |
| `filter` | `filter(fn: (row: T) => boolean): CSVTable<T>` |
| `addition` | `addition(field: keyof T): number` |
| `substraction` | `substraction(field: keyof T): number` |
| `multiplication` | `multiplication(field: keyof T): number` |
| `division` | `division(field: keyof T): number` |

### Reader signatures

| Export | Signature |
|---|---|
| `BrowserCSVReader.read` | `read(file: File): Promise<CSVTable>` |
| `NodeCSVReader.read` | `read(path: string): Promise<CSVTable>` |
| `NodeStreamCSVReader.read` | `read(path: PathLike, options?: StreamOptions): AsyncIterable<CSVRow>` |
| `NodeStreamCSVReader.readAll` | `readAll(path: PathLike, options?: StreamOptions): Promise<CSVRow[]>` |
| `parseAsync` | `parseAsync(text: string, options?: ParseAsyncOptions): Promise<CSVRow[]>` |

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
const total = table.filter(r => Number(r.salary) > 0).addition('salary')
console.log(total) // 2500
```

Rendering an HTML table in the browser:
```js
import { CSVTable } from '@useful-libs/csvx'

const html = CSVTable.fromCSV('name,age\nAlice,30\nBob,25').toTable({
  caption: 'Users',
  tableClass: 'grid',
})
document.querySelector('#out')!.innerHTML = html
```

<a id="notes--limitations"></a>
## ❗ Notes & Limitations

> [!NOTE]
> `CSVParser.parse` handles quoted fields: commas inside double quotes, escaped quotes (`""`) and newlines inside quoted fields are supported. `parseAsync` and `NodeStreamCSVReader` instead split lines on `delimiter` and do not handle quoted fields.

> [!CAUTION]
> `CSVSerializer.stringify` uses the keys of the *first* object to determine header order, joins fields with `,` without quoting, and fills missing values with `''`. If row objects have different keys or values contain commas/quotes, the output may not round-trip through the parser.

> [!TIP]
> For large files in Node.js, prefer `NodeStreamCSVReader` (streaming) over `NodeCSVReader` (reads the whole file). For complex RFC 4180 edge cases, consider robust libraries like `csv-parse` or `papaparse` (browser).

## 🤝 Contributing <a id="contributing"></a>

Contributions are welcome! If you plan to improve parser robustness or add features:
1. Fork the repo and create a branch.
2. Add tests covering the new behavior.
3. Open a PR with a clear description of changes.

Please keep changes focused and add tests for parsing edge cases when applicable.

## 📝 License <a id="license"></a>

MIT
