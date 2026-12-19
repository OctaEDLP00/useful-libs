# @useful-libs/b2

Convert between bytes and human-readable storage units (KB, MB, GB, TB, PB), inspired by the [ms](https://github.com/vercel/ms) package but for digital data sizes.

## Installation

```bash
npm install @useful-libs/b2
pnpm add @useful-libs/b2
```

## Usage

### Parse strings into bytes

```ts
import { b2, parse } from '@useful-libs/b2'

b2('1 KB')   // => 1024
b2('2 MB')   // => 2097152
b2('500')    // => 500  (bare numbers are treated as bytes)

parse('1.5 GB')  // => 1610612736
```

All unit variants are case-insensitive and accept long, short, and abbreviated forms:

| Unit        | Accepted forms                            |
|-------------|-------------------------------------------|
| Bytes       | `b`, `byte`, `bytes`                      |
| Kilobytes   | `k`, `kb`, `kbs`, `kilobyte`, `kilobytes` |
| Megabytes   | `m`, `mb`, `mbs`, `megabyte`, `megabytes` |
| Gigabytes   | `g`, `gb`, `gbs`, `gigabyte`, `gigabytes` |
| Terabytes   | `t`, `tb`, `tbs`, `terabyte`, `terabytes` |
| Petabytes   | `p`, `pb`, `pbs`, `petabyte`, `petabytes` |

Invalid strings return `NaN`:

```ts
parse('abc')       // => NaN
parse('1 parsec')  // => NaN
```

### Format numbers into strings

```ts
import { b2, format } from '@useful-libs/b2'

format(1024)            // => '1 KB'
format(2 * 1024)        // => '2 KB'
format(1024 ** 2)       // => '1 MB'
format(1024 ** 3)       // => '1 GB'
format(1024 ** 4)       // => '1 TB'
format(1024 ** 5)       // => '1 PB'

b2(1024)                // => '1 KB'
```

### Verbose (long) formatting

Pass `{ long: true }` to get full unit names:

```ts
format(1024, { long: true })        // => '1 kilobyte'
format(2 * 1024, { long: true })    // => '2 kilobytes'
format(1024 ** 2, { long: true })   // => '1 megabyte'

b2(1024, { long: true })            // => '1 kilobyte'
```

### Typed strings

`StringValue` is a template literal type that only accepts valid numeric-unit strings, enforced at compile time:

```ts
import { parseStrict, type StringValue } from '@useful-libs/b2'

const size: StringValue = '4.5 MB'
parseStrict(size)   // => 4718592

// @ts-expect-error - unknown unit
const bad: StringValue = '1 parsec'
```

## API

### `b2(value, options?)`

Dispatch helper. Passing a string parses it to bytes; passing a number formats it.

| Parameter | Type                    | Description              |
|-----------|-------------------------|--------------------------|
| `value`   | `StringValue \| number` | Value to parse or format |
| `options` | `Options`               | Formatting options       |

### `parse(str): number`

Parses a string to bytes. Throws if the input is not a non-empty string of length ≤ 100. Returns `NaN` for unparseable strings.

### `parseStrict(value): number`

Type-safe version of `parse` that accepts only `StringValue`.

### `format(bytes, options?): string`

Formats a number of bytes to a human-readable string. Throws for non-finite numbers.

| Option | Type      | Default | Description                           |
|--------|-----------|---------|---------------------------------------|
| `long` | `boolean` | `false` | Use full unit names (e.g. `kilobyte`) |

### Types

| Type | Definition | Description |
|------|------------|-------------|
| `StringValue` | `` `${number}` \| `${number}${UnitAnyCase}` \| `${number} ${UnitAnyCase}` `` | Valid numeric-unit strings (e.g. `'500'`, `'4.5 MB'`); enforced at compile time |
| `Options` | `{ long?: boolean }` | Formatting options for `b2` / `format` |
| `DataUnit` | `Bytes \| Kilobytes \| Megabytes \| Gigabytes \| Terabytes \| Petabytes` | Lowercase unit variants (e.g. `'kb'`, `'megabytes'`) |
| `UnitAnyCase` | `Capitalize<DataUnit> \| Uppercase<DataUnit> \| DataUnit` | Any-case unit variant (units are case-insensitive) |
| `Bytes` | `'bytes' \| 'byte' \| 'b'` | Byte unit variants |
| `Kilobytes` | `'kilobytes' \| 'kilobyte' \| 'kbs' \| 'kb' \| 'k'` | Kilobyte unit variants |
| `Megabytes` | `'megabytes' \| 'megabyte' \| 'mbs' \| 'mb' \| 'm'` | Megabyte unit variants |
| `Gigabytes` | `'gigabytes' \| 'gigabyte' \| 'gbs' \| 'gb' \| 'g'` | Gigabyte unit variants |
| `Terabytes` | `'terabytes' \| 'terabyte' \| 'tbs' \| 'tb' \| 't'` | Terabyte unit variants |
| `Petabytes` | `'petabytes' \| 'petabyte' \| 'pbs' \| 'pb' \| 'p'` | Petabyte unit variants |

## Units

The library uses the **binary (IEC)** convention where 1 KB = 1024 bytes.

## License

MIT
