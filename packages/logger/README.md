<details>
<summary>Quick navigation 🧭</summary>

- [Installation](#installation)
- [Quick start](#quick-start)
- [API](#api)
  - [Logger class](#logger-class)
  - [PREFIXES & createPrefix](#prefixes--createprefix)
- [Types](#types)
- [Examples](#examples)
- [Notes & recommendations](#notes--recommendations)
- [Contributing](#contributing)
- [License](#license)

</details>

# logger 📝

A small, zero-dependency console logger utility that emits messages prefixed with styled labels. Designed for Node.js; it leverages `util.styleText` for colored prefixes. Exposes a singleton-style `Logger` class, a `PREFIXES` constant map and a `createPrefix` helper.

<a id="installation"></a>
## 📦 Installation

```useful-libs/packages/logger/src/logger.ts#L1-40
# npm
npm install @useful-libs/logger

# pnpm
pnpm add @useful-libs/logger
```

> [!NOTE]
> This package is intended for Node.js environments because it uses `node:util`'s `styleText`. Adaptions are required for browser usage (e.g., remove styling or use CSS).

<a id="quick-start"></a>
## 🚀 Quick start

```useful-libs/packages/logger/src/logger.ts#L1-40
import { Logger } from '@useful-libs/logger'

const logger = Logger.getInstance()
logger.log('Hello, world!')
logger.info('Server started on port', 3000)
logger.error(new Error('boom'))
```

<a id="api"></a>
## 📚 API

Public exports:
- `Logger` — the main class (singleton access pattern via `Logger.getInstance()`).
- `createPrefix(label, color, bracketColor?)` — helper to produce styled prefixes.
- `PREFIXES` — const map with prebuilt styled prefixes.

<a id="logger-class"></a>
### Logger class

High-level contract and notable methods (the class mirrors many Console methods and adds prefixed output):

- `static getInstance(): Logger` — returns the singleton `Logger` instance.
- `log(...args: unknown[]): void`
- `_log(prefix?: keyof typeof PREFIXES, ...args: unknown[]): void` — variant allowing a custom prefix key.
- `info(...args: unknown[]): void`
- `_info(prefix?: keyof typeof PREFIXES, ...args: unknown[]): void`
- `warn(...args: unknown[]): void`
- `_warn(prefix?: keyof typeof PREFIXES, ...args: unknown[]): void`
- `error(...args: unknown[]): void`
- `_error(prefix?: keyof typeof PREFIXES, ...args: unknown[]): void`
- `debug(...args: unknown[]): void`
- `_debug(prefix?: keyof typeof PREFIXES, ...args: unknown[]): void`
- `trace(...args: unknown[]): void`
- ...and many more console-like helpers: `clear`, `count`, `countReset`, `group`, `groupEnd`, `time`, `timeEnd`, `timeLog`, `timeStamp`, `profile`, `profileEnd`, `dir`.

Control:
- `Logger.getInstance().toggleLogging = false` — set to `false` to mute logging (setter property `toggleLogging`).

Internals:
- Uses a centralized `printMessage(method, prefix, args)` to dispatch to `console[method]` and the styled prefix from `PREFIXES`.

<a id="prefixes--createprefix"></a>
### PREFIXES & createPrefix

`PREFIXES` is a map of named, styled labels (e.g. `LOG`, `INFO`, `ERROR`) produced by `createPrefix`. `createPrefix(label, color, bracketColor?)` builds a string that combines bracket characters and a colored label using `styleText`.

Example of `PREFIXES` keys:
- `log`, `debug`, `info`, `warn`, `error`, `trace`, `clear`, `count`, `countReset`, `group`, `groupEnd`, `time`, `timeEnd`, `timeLog`, `timeStamp`, `profile`, `profileEnd`, `dir`.

<a id="types"></a>
## 🧾 Types

Key inferred type signatures (readers can check `src/logger.ts` for exact code):

```useful-libs/packages/logger/src/logger.ts#L1-220
class Logger {
  private static instance: Logger | null
  private enableLogging: boolean
  static getInstance(): Logger
  log(...args: unknown[]): void
  _log(prefix?: keyof typeof PREFIXES, ...args: unknown[]): void
  // ... other console-like methods
  set toggleLogging(enable: boolean) // setter to enable/disable logging
}
```

`PREFIXES` is `as const` — its keys are usable as the `prefix` parameter in underscore-prefixed methods (e.g. `_log('error', 'message')`).

<a id="examples"></a>
## ✨ Examples

Basic usage:

```useful-libs/packages/logger/src/logger.ts#L1-80
import { Logger } from '@useful-libs/logger'
const logger = Logger.getInstance()

logger.log('Application started')
logger.info('Listening on', 8080)
logger.warn('Cache almost full')
logger.error('Failed to connect to DB', { code: 'ECONNREFUSED' })
```

Using a different prefix from `PREFIXES`:

```useful-libs/packages/logger/src/logger.ts#L1-80
// Use underscore variant to select an alternate prefix (keys in PREFIXES)
logger._info('debug', 'This will use the PREFIXES.debug prefix and console.log behavior')
```

Toggle logging (mute/unmute):

```useful-libs/packages/logger/src/logger.ts#L1-120
const log = Logger.getInstance()
log.toggleLogging = false  // mute
log.toggleLogging = true   // unmute
```

Programmatic prefix creation:

```useful-libs/packages/logger/src/logger.ts#L1-40
import { createPrefix, PREFIXES } from '@useful-libs/logger'
const myPrefix = createPrefix('MYAPP', 'magenta', 'gray')
console.log(myPrefix, 'custom message')
```

<a id="notes--recommendations"></a>
## ⚠️ Notes & recommendations

> [!NOTE]
> This module uses `node:util`'s `styleText` to create colored strings. That API and behavior are Node-specific. If you intend to use this library in browser contexts, you'll need to replace or polyfill styling behavior.

> [!TIP]
> Use the underscore-prefixed variants (e.g. `_log`, `_warn`) if you need to select a different visual prefix for a message. Provide one of the keys of `PREFIXES` as the first argument.

> [!CAUTION]
> The `Logger` class uses a singleton pattern. If your environment spawns multiple isolated contexts (workers, child processes), obtain a logger instance per context rather than expecting cross-context singletons to share state.

> [!WARNING]
> Avoid logging extremely large objects directly; prefer serializing or summarizing to prevent performance and readability issues in the console.

Performance
- The approach is optimized for clarity and developer experience; the cost of `styleText` is minimal for interactive logging. For extremely hot logging paths consider batching or lightweight string prefixes.

<a id="contributing"></a>
## 🤝 Contributing

- Fork the repository and open a pull request with small, focused changes.
- Add unit tests for behavioral changes.
- Update README when public API or prefix keys change.

<a id="license"></a>
## 📄 License

MIT