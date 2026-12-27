# @useful-libs/logger

Structured console logger with styled prefixes for Node.js.

## Install

```bash
npm install @useful-libs/logger
pnpm add @useful-libs/logger
```

## Usage

```ts
import { Logger } from '@useful-libs/logger'

const logger = Logger.getInstance()
logger.info('Server started on port', 3000)
logger.warn('Cache size high')
logger.error('Connection failed', new Error('timeout'))

// Disable / re-enable output
logger.off()
logger.on()

// Or via the setter
logger.toggleLogging = false
```

Use underscore variants to pick a different prefix for a single call (first argument is a predefined key or a custom prefix string):

```ts
logger._info('debug', 'This uses the DEBUG prefix style but the info console method')
logger._log('warn', 'A log-method message with the WARN prefix')
```

Custom prefixes:

```ts
import { Logger, createPrefix } from '@useful-libs/logger'

const logger = Logger.getInstance()
const myPrefix = createPrefix('MYAPP', 'magenta')
logger._info(myPrefix, 'hello')
```

## API

| Export | Signature | Description |
|---|---|---|
| `Logger.getInstance()` | `getInstance(): Logger` | Singleton accessor |
| `logger.log` | `log(...args: unknown[]): void` | `console.log` with the `LOG` prefix |
| `logger.debug` | `debug(...args: unknown[]): void` | `console.debug` with the `DEBUG` prefix |
| `logger.info` | `info(...args: unknown[]): void` | `console.info` with the `INFO` prefix |
| `logger.warn` | `warn(...args: unknown[]): void` | `console.warn` with the `WARN` prefix |
| `logger.error` | `error(...args: unknown[]): void` | `console.error` with the `ERROR` prefix |
| `logger.trace` | `trace(...args: unknown[]): void` | `console.trace` with the `TRACE` prefix |
| `logger.clear` | `clear(...args: unknown[]): void` | `console.clear` with the `CLEAR` prefix |
| `logger.count` | `count(...args: unknown[]): void` | `console.count` with the `COUNT` prefix |
| `logger.countReset` | `countReset(...args: unknown[]): void` | `console.countReset` with the `COUNT_RESET` prefix |
| `logger.group` | `group(...args: unknown[]): void` | `console.group` with the `GROUP` prefix |
| `logger.groupEnd` | `groupEnd(...args: unknown[]): void` | `console.groupEnd` with the `GROUP_END` prefix |
| `logger.time` | `time(...args: unknown[]): void` | `console.time` with the `TIME` prefix |
| `logger.timeEnd` | `timeEnd(...args: unknown[]): void` | `console.timeEnd` with the `TIME_END` prefix |
| `logger.timeLog` | `timeLog(...args: unknown[]): void` | `console.timeLog` with the `TIME_LOG` prefix |
| `logger.timeStamp` | `timeStamp(...args: unknown[]): void` | `console.timeStamp` with the `TIME_STAMP` prefix |
| `logger.profile` | `profile(...args: unknown[]): void` | `console.profile` with the `PROFILE` prefix |
| `logger.profileEnd` | `profileEnd(...args: unknown[]): void` | `console.profileEnd` with the `PROFILE_END` prefix |
| `logger.dir` | `dir(...args: unknown[]): void` | `console.dir` with the `DIR` prefix |
| `logger._log` etc. | `_<level>(prefix?: string, ...args: unknown[]): void` | Same console method as `<level>`, but with the given prefix string (defaults to the `LOG` prefix). Available for every level above: `_log`, `_debug`, `_info`, `_warn`, `_error`, `_trace`, `_clear`, `_count`, `_countReset`, `_group`, `_groupEnd`, `_time`, `_timeEnd`, `_timeLog`, `_timeStamp`, `_profile`, `_profileEnd`, `_dir` |
| `logger.on` / `logger.off` | `on(): void` / `off(): void` | Enable / disable output |
| `logger.toggleLogging` | `set toggleLogging(enable: boolean)` | Setter alias for `on()` / `off()` |
| `createPrefix` | `createPrefix(label: string, color: Colors, bracketColor?: Colors): string` | Build a styled `[LABEL]` prefix with `node:util` `styleText` colors |
| `PREFIXES` | `Record<'log' \| 'debug' \| 'info' \| 'warn' \| 'error' \| 'trace' \| 'clear' \| 'count' \| 'countReset' \| 'group' \| 'groupEnd' \| 'time' \| 'timeEnd' \| 'timeLog' \| 'timeStamp' \| 'profile' \| 'profileEnd' \| 'dir', string>` | Pre-styled prefix strings |

The default export is `{ Logger, createPrefix, PREFIXES }`.

## License

MIT
