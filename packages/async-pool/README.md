# @useful-libs/async-pool

Tiny p-limit style concurrency limiter for async tasks. Zero dependencies.

## Install

```bash
npm install @useful-libs/async-pool
pnpm add @useful-libs/async-pool
```

## Usage

```ts
import { pLimit } from '@useful-libs/async-pool'

const limit = pLimit(2)
const [a, b] = await Promise.all([limit(fetchA), limit(fetchB)])
```

## API

### `pLimit(concurrency: number): Limited`

Returns a `limited(task)` runner executing at most `concurrency` tasks at once (FIFO). Throws `TypeError` unless `concurrency` is a positive integer.

| Member | Signature | Description |
|---|---|---|
| `limited` | `<T>(task: () => T \| Promise<T>) => Promise<T>` | Enqueues work; settles with its outcome. |
| `activeCount` | `number` | Tasks currently executing. |
| `pendingCount` | `number` | Tasks waiting for a slot. |

### `Limited`

Callable runner interface with `activeCount`/`pendingCount`.

## License

MIT
