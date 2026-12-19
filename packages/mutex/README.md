# @useful-libs/mutex

Tiny async mutex with FIFO fairness, acquire timeouts and a `runExclusive` helper. Zero dependencies.

## Install

```bash
npm install @useful-libs/mutex
pnpm add @useful-libs/mutex
```

## Usage

```ts
import { Mutex } from '@useful-libs/mutex'

const mutex = new Mutex()
await mutex.runExclusive(() => writeFile(path, data))

const release = await mutex.acquire(1000)
try {
  // critical section
} finally {
  release()
}
```

## API

| Member | Signature | Description |
|---|---|---|
| `acquire` | `(timeoutMs?: number) => Promise<() => void>` | Waits in FIFO order; rejects past the deadline (timed-out waiters leave the queue, the owner keeps the lock). Releasers are idempotent. |
| `runExclusive` | `<T>(fn: () => T \| Promise<T>) => Promise<T>` | Runs with the lock held, always releasing (rethrows errors). |
| `isLocked` | `boolean` | Whether the lock is currently held. |

## License

MIT
