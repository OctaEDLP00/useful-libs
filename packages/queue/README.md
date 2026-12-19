# @useful-libs/queue

Tiny FIFO async task queue with configurable concurrency. Zero dependencies.

## Install

```bash
npm install @useful-libs/queue
pnpm add @useful-libs/queue
```

## Usage

```ts
import { createQueue } from '@useful-libs/queue'

const q = createQueue({ concurrency: 2 })
const [a, b] = await Promise.all([q.add(fetchA), q.add(fetchB)])
await q.onIdle()
```

## API

### `createQueue(options?: QueueOptions): Queue`

Tasks start synchronously while a slot is free, in FIFO order. Sync throws and rejections settle the returned promise and pull the next task — the queue never stalls.

| Member | Signature | Description |
|---|---|---|
| `add` | `<T>(task: QueueTask<T>) => Promise<T>` | Enqueues sync/async work; settles with its outcome. |
| `size` | `number` | Tasks waiting for a slot. |
| `running` | `number` | Tasks currently executing. |
| `clear` | `() => void` | Drops waiting tasks (rejected with `Error('Queue cleared')`); running tasks unaffected. |
| `onIdle` | `() => Promise<void>` | Resolves when nothing waits or runs (immediately when idle). |

### Types

`QueueTask<T>` (`() => T | Promise<T>`), `QueueOptions` (`{ concurrency?: number }`, minimum `1`, default `1`), `Queue`.

## License

MIT
