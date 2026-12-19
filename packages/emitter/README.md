# @useful-libs/emitter

Tiny typed event emitter (`on`/`off`/`once`/`emit`) with unsubscribe handles. Zero dependencies.

## Install

```bash
npm install @useful-libs/emitter
pnpm add @useful-libs/emitter
```

## Usage

```ts
import { createEmitter } from '@useful-libs/emitter'

type Events = { data: [value: string]; count: [n: number] }

const emitter = createEmitter<Events>()
const off = emitter.on('data', v => console.log(v))
emitter.emit('data', 'x')
off()
```

## API

### `createEmitter<Events extends EventMap>(): Emitter<Events>`

Creates an emitter keyed by an event→args-tuple map. Emitting an event with no listeners is a no-op; handler errors propagate to the `emit` caller; listeners removed during `emit` still run that round (snapshot).

| Method | Signature | Description |
|---|---|---|
| `on` | `(event, handler) => () => void` | Subscribes, returns an unsubscribe function. |
| `off` | `(event, handler) => void` | Removes a handler (no-op when absent). |
| `once` | `(event, handler) => void` | Auto-removes after the first emit. |
| `emit` | `(event, ...args) => void` | Calls handlers in registration order. |
| `clear` | `(event?) => void` | Removes one event's handlers, or all when omitted. |

### Types

`EventMap` (`Record<string, unknown[]>`), `EventHandler<Args>`, `Emitter<Events>`.

## License

MIT
