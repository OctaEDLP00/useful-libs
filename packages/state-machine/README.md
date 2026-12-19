# @useful-libs/state-machine

Tiny finite state machine with predictable transitions and inferred literal types. States, events and guards-free transitions only — deliberately not a framework. Zero dependencies.

## Install

```bash
npm install @useful-libs/state-machine
pnpm add @useful-libs/state-machine
```

## Usage

```ts
import { createMachine } from '@useful-libs/state-machine'

const m = createMachine({
  initial: 'idle',
  states: {
    idle: { on: { START: 'loading' } },
    loading: { on: { SUCCESS: 'success', ERROR: 'error' } },
    success: {},
    error: {},
  },
})

m.send('START') // true
m.state // 'loading'
m.reset() // back to 'idle'
```

States and events infer as string-literal unions; unknown initial states and transition targets throw at creation.

## API

| Export | Signature | Description |
|---|---|---|
| `createMachine` | `<S, E>(config: MachineConfig<S, E>) => Machine<S, E>` | Validates and builds the machine. |
| `state` | `S` (readonly) | Current state. |
| `send` | `(event: E) => boolean` | Transitions when defined; `false` leaves state untouched. |
| `reset` | `() => void` | Returns to the initial state. |
| `MachineConfig` / `StateConfig` / `Machine` | types | `{ initial, states }`, `{ on? }`, live handle. |

## License

MIT
