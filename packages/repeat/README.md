# @useful-libs/repeat

Tiny repetitive task scheduler with backoff, jitter and run limits. Zero dependencies.

## Install

```bash
npm install @useful-libs/repeat
pnpm add @useful-libs/repeat
```

## Usage

```ts
import { repeat } from '@useful-libs/repeat'

const handle = repeat(() => poll(), { interval: 5_000, maxRuns: 10 })
await handle.done
handle.stop() // cancel early
```

## API

### `repeat(fn: (run: number) => void | Promise<void>, options?: RepeatOptions): RepeatHandle`

First run is scheduled on the next tick (the handle is already available inside run 1). Each wait is `interval` after a success, or `interval * backoff^(consecutiveFailures - 1)` after failures (randomized within `[0, wait]` with `jitter`). The failure streak resets on success. Failures never stop the loop — observe them with `onError` (must not throw).

| Member | Signature | Description |
|---|---|---|
| `stop` | `() => void` | Cancels the pending wait; the loop exits. |
| `done` | `Promise<void>` | Resolves once the loop exits. |
| `runs` | `number` | Runs started so far. |

### `RepeatOptions`

| Property | Type | Default | Description |
|---|---|---|---|
| `interval` | `number` | `1000` | Base wait in ms between runs. |
| `backoff` | `number` | `1` | Multiplier per consecutive failure. |
| `jitter` | `boolean` | `false` | Randomize each wait within `[0, computed]`. |
| `maxRuns` | `number` | `Infinity` | Stop after this many runs. |
| `onError` | `(error, run) => void` | — | Called on failure; the loop continues. |

## License

MIT
