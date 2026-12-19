# @useful-libs/semaphore

Tiny async semaphore with configurable capacity, acquire timeouts and a `runExclusive` helper. Zero dependencies.

## Install

```bash
npm install @useful-libs/semaphore
pnpm add @useful-libs/semaphore
```

## Usage

```ts
import { Semaphore } from '@useful-libs/semaphore'

const sem = new Semaphore(2)
await sem.runExclusive(() => writeFile(path, data))

const release = await sem.acquire(1000)
try {
  // at most 2 holders here
} finally {
  release()
}
```

## API

| Member | Signature | Description |
|---|---|---|
| `constructor` | `(capacity: number)` | Throws `TypeError` unless a positive integer. |
| `capacity` | `number` | Max simultaneous holders. |
| `available` | `number` | Free slots. |
| `acquire` | `(timeoutMs?: number) => Promise<() => void>` | Waits in FIFO order; rejects past the deadline (timed-out waiters leave the queue, held slots are kept). Releasers are idempotent. |
| `runExclusive` | `<T>(fn: () => T \| Promise<T>) => Promise<T>` | Runs with a slot held, always releasing (rethrows errors). |

## License

MIT
