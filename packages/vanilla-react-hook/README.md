# vanilla-react-hook ⚛️

Lightweight, minimal hooks inspired by React for environments where you want hook-like ergonomics without depending on React. This package provides two small utilities: `useState` and `useEffect`. They're intended for simple scripts, utilities, tests, or tiny renderers where you control invocation and lifecycle manually.

<details>
<summary>Quick navigation 🔎</summary>

- [Installation](#installation)  
- [Quick Start](#quick-start)  
- [API Reference](#api-reference)  
  - [useState](#usestate)  
  - [useEffect](#useeffect)  
- [Types (exhaustive)](#types-exhaustive)  
- [Examples](#examples)  
  - [Manual renderer example](#manual-renderer-example)  
  - [Test-friendly usage](#test-friendly-usage)  
- [Best practices & notes](#best-practices--notes)  
- [Contributing](#contributing)  
- [License](#license)

</details>

## Installation 📦

You can install from npm / pnpm / yarn:

```useful-libs/packages/vanilla-react-hook/README.md#L1-5
# npm
npm install @useful-libs/vanilla-react-hook

# pnpm
pnpm add @useful-libs/vanilla-react-hook

# yarn
yarn add @useful-libs/vanilla-react-hook
```

Local monorepo usage (example):

```useful-libs/packages/vanilla-react-hook/README.md#L6-12
# from repo root (pnpm workspace)
pnpm --filter ./packages/vanilla-react-hook add ./packages/vanilla-react-hook
```

## Quick Start ⚡ <a name="quick-start"></a>

Import and use the hooks just like you would expect in a tiny local context:

```useful-libs/packages/vanilla-react-hook/README.md#L13-28
import { useState, useEffect } from '@useful-libs/vanilla-react-hook'

// useState
const [count, setCount] = useState(0)
setCount(prev => prev + 1)

// useEffect
const cleanup = useEffect(() => {
  const id = setInterval(() => console.log('tick'), 1000)
  return () => clearInterval(id)
}, [])
// call cleanup() when you want to remove the effect
```

> [!NOTE]
> These hooks do not auto-trigger UI re-renders. They are lightweight helpers that provide the same ergonomics as React hooks but require you to manage rendering or subscriptions yourself.

## API Reference 📚 <a name="api-reference"></a>

### useState <a name="usestate"></a> 🧠

Signature:

```useful-libs/packages/vanilla-react-hook/README.md#L29-36
function useState<S>(initialState: S | (() => S)): [S, (action: S | ((prev: S) => S)) => void]
```

Description:
- Returns a tuple `[state, setState]`.
- `setState` accepts either a new state value or an updater function `(prev) => next`.

Behavior:
- State is local to the call site.
- There is no automatic rendering; call a render or notify function manually when state changes.

### useEffect <a name="useeffect"></a> ⚙️

Signature:

```useful-libs/packages/vanilla-react-hook/README.md#L37-44
function useEffect(effect: () => void | (() => void), dependencies: unknown[]): () => void
```

Description:
- Runs `effect()` synchronously when invoked and returns the cleanup function (if any) provided by the effect.
- `dependencies` is an array used to detect changes; the implementation compares each entry by strict equality (`===`).
- The hook returns a cleanup function you can call to teardown the effect.

> [!TIP]
> Call the returned cleanup when you want to manually unmount the effect (e.g. when a component would unmount in a UI framework).

## Types (exhaustive) 🧾 <a name="types-exhaustive"></a>

The package ships with TypeScript declarations. Below are the key types (extracted from `src/types.d.ts`):

```useful-libs/packages/vanilla-react-hook/README.md#L45-84
type SetStateAction<S> = S | ((prevState: S) => S)
type Dispatch<A> = (value: A) => void
type EffectCallback = () => void | (() => void)

export type { EffectCallback, SetStateAction, Dispatch }
```

Detailed table:

| Export / Type | Definition | Description |
|---|---:|---|
| `useState<S>` | `(initialState: S \| () => S) => [S, Dispatch<SetStateAction<S>>]` | Returns current state and a setter that accepts a value or updater function. |
| `useEffect` | `(effect: EffectCallback, dependencies: unknown[]) => () => void` | Runs `effect` immediately and returns cleanup; compares dependencies by strict equality. |
| `SetStateAction<S>` | `S \| ((prevState: S) => S)` | Union used by `setState`. |
| `Dispatch<A>` | `(value: A) => void` | Generic dispatch type for setters. |
| `EffectCallback` | `() => void \| (() => void)` | Effect may return a cleanup function or nothing. |

## Examples 💡 <a name="examples"></a>

Basic usage (JS):

```useful-libs/packages/vanilla-react-hook/README.md#L85-106
import { useState, useEffect } from '@useful-libs/vanilla-react-hook'

const [name, setName] = useState('anonymous')
console.log(name) // 'anonymous'
setName('Octav')   // update to 'Octav'
```

Manual renderer example — recreating a tiny render loop that re-renders when state changes:

```useful-libs/packages/vanilla-react-hook/README.md#L107-148
import { useState } from '@useful-libs/vanilla-react-hook'

// Very small manual renderer pattern
function createRenderer() {
  let renderFn = () => {}
  return {
    setRender(fn: () => void) {
      renderFn = fn
    },
    render() {
      renderFn()
    }
  }
}

const renderer = createRenderer()

// Component-like function
function Counter() {
  const [count, setCount] = useState(0)

  // Register render action that will be called by setState side-effect
  renderer.setRender(() => {
    console.log('render -> count:', count)
  })

  return { count, setCount }
}

const c = Counter()
c.setCount(prev => prev + 1) // call this and then manually trigger renderer.render() if needed
renderer.render()
```

> [!NOTE]
> The library does not integrate with React: the manual renderer example demonstrates how you might coordinate `useState` with your own render loop.

Test-friendly usage:

```useful-libs/packages/vanilla-react-hook/README.md#L149-180
import { useEffect } from '@useful-libs/vanilla-react-hook'

const cleanup = useEffect(() => {
  const id = setInterval(() => console.log('running'), 100)
  return () => clearInterval(id)
}, [])

// In tests, ensure you call cleanup to avoid timers leaking:
cleanup()
```

## Best practices & notes ✅ <a name="best-practices--notes"></a>

> [!IMPORTANT]
> These hooks are not a full replacement for React hooks. They are minimal helpers for state/effect patterns in simple environments.

> [!CAUTION]
> Because there is no automatic reconciliation or rendering, you must explicitly re-render or subscribe to state changes in your environment.

> [!TIP]
> For complex UIs, prefer established frameworks (React, Preact, Solid, etc.). Use these utilities for scripts, utilities, or test scaffolding.

Practical recommendations:
- Always call the cleanup returned by `useEffect` in tests to avoid timers/listener leaks.
- If you need an observable pattern (auto updates), wrap `useState` with a small event emitter or a subscription system that your UI listens to and re-renders when state changes.

## Contributing 🤝 <a name="contributing"></a>

- Fork the repository, create a branch, run tests and open a PR.
- Keep changes small and include tests for behavior changes.
- If you add new hooks, include TypeScript definitions and README examples.

## License 📜 <a name="license"></a>

MIT

> [!NOTE]
> If you want, I can:
> - Translate this README back to Spanish/other languages.
> - Add runnable examples (eg. a minimal HTML page demonstrating a manual renderer).
> - Generate additional TypeScript reference docs from the `.d.ts` files.