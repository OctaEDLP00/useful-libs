# @useful-libs/permissions

Typed, zero-dependency queries, observers and capability checks for browser permissions and Web APIs.

Browser APIs do not share one permission workflow. Some expose state through the Permissions API, some require their own request method, and others need a direct API call. This package gives those differences one predictable interface without pretending they behave the same way.

- `query()` and `watch()` work across every supported permission.
- `request()` exists only for APIs with a real access operation.
- `capability()` answers "is the API available?" and is separate from "is access granted?".
- Importing the package never touches browser globals, so it is SSR-safe.
- No runtime dependencies. ESM only, ships its own types.

## Install

```bash
npm install @useful-libs/permissions
pnpm add @useful-libs/permissions
yarn add @useful-libs/permissions
bun add @useful-libs/permissions
```

## Usage

```ts
import { permissions } from '@useful-libs/permissions'

// Query without prompting.
const result = await permissions.query('geolocation')
console.log(result.state) // 'granted' | 'denied' | 'prompt' | 'unsupported'

// Is the API available in this environment?
permissions.isSupported('geolocation')

// Watch changes (throws when the descriptor cannot be observed).
const unsubscribe = await permissions.watch('geolocation', next => {
  console.log('Geolocation permission:', next.state)
})
unsubscribe()

// Query several permissions at once.
const states = await permissions.queryMany(['camera', 'microphone'])

// Combined observer for settings screens.
const observer = await permissions.observe(['camera', 'microphone'])
const stop = observer.subscribe(snapshot => {
  console.log(snapshot.camera.state, snapshot.microphone.state)
})
stop()
observer.close()
```

### Requesting access

`request()` is adapter-specific and only exists where the underlying API has a real
operation. The returned `value` belongs to the caller.

```ts
// Notifications: Notification.requestPermission()
const notifications = await permissions.request('notifications')
if (notifications.state === 'granted') {
  // notifications.value === 'granted'
}

// Camera: getUserMedia({ video: true }) — stop the tracks when done.
const camera = await permissions.request('camera', {
  constraints: { video: { facingMode: 'environment' } },
})
if (camera.state === 'granted') {
  camera.value.getTracks().forEach(track => track.stop())
}

// Geolocation and clipboard calls preserve user activation: they are invoked
// synchronously before the promise is returned.
const position = await permissions.request('geolocation', { timeout: 5000 })
const items = await permissions.request('clipboard-read')
await permissions.request('clipboard-write', { text: 'hello' })
```

Query-only permissions (Bluetooth, sensors, storage access, …) resolve with an
`unsupported` result when requested. That is intentional: a queryable
permission is not necessarily requestable through this package.

## API

### `permissions` / `createPermissionManager(options?)`

`permissions` is a shared default manager. `createPermissionManager()` returns an
isolated manager (its own adapter registry and no shared state).

| Option | Type | Default | Description |
|---|---|---|---|
| `adapters` | `Iterable<PermissionAdapter>` | — | Registered after the built-ins; same-name adapters replace them. |
| `builtins` | `boolean` | `true` | Register the built-in catalog. |

| Method | Signature | Description |
|---|---|---|
| `query` | `(name) => Promise<PermissionQueryResult>` | Reads state without prompting. Unknown or unsupported descriptors resolve as `unsupported`. |
| `queryMany` | `(names, { sequential? }) => Promise<Record<string, PermissionQueryResult>>` | Preserves keys and keeps unsupported results. Deduplicates names. |
| `request` | `(name, options?) => Promise<PermissionRequestResult<T>>` | Runs the adapter's access operation. Typed per permission name. |
| `watch` | `(name, listener) => Promise<() => void>` | Listens to `change` events. Emits only on changes. Throws `PermissionUnsupportedError` when it cannot observe. |
| `observe` | `(names, { immediate? }) => Promise<PermissionObserver>` | Initial snapshot plus combined subscriptions. `immediate` defaults to `true`. |
| `capability` | `(name) => CapabilityResult` | API availability + secure-context check. |
| `isSupported` | `(name) => boolean` | Shorthand for `capability(name).supported`. |
| `register` | `(adapter, { replace? }) => void` | Registers an adapter. Duplicate names throw unless `replace` is `true`. |
| `unregister` | `(name) => boolean` | Removes an adapter. |
| `has` | `(name) => boolean` | Whether an adapter is registered. |
| `getAdapter` | `(name) => PermissionAdapter \| undefined` | Looks up an adapter. |
| `names` | `() => string[]` | Registered names in insertion order. |

### Results

```ts
type PermissionQueryResult =
  | { state: 'granted' | 'denied' | 'prompt'; supported: true }
  | {
      state: 'unsupported'
      supported: false
      reason: 'api-unavailable' | 'descriptor-unsupported' | 'environment'
    }

type PermissionRequestResult<T> =
  | { state: 'granted'; supported: true; value: T }
  | { state: 'denied' | 'prompt'; supported: true }
  | {
      state: 'unsupported'
      supported: false
      reason: 'api-unavailable' | 'descriptor-unsupported' | 'environment'
    }
```

Unsupported descriptors are results; unexpected browser failures are thrown as
typed errors. Only `watch()` throws for unsupported descriptors, because a
subscription that can never emit would otherwise fail silently.

### `PermissionObserver`

| Member | Description |
|---|---|
| `states` | Current snapshot of every observed permission. |
| `subscribe(listener, { immediate? })` | Emits a snapshot immediately by default, then on every change. Returns an unsubscribe function. |
| `close()` | Stops all underlying subscriptions and clears listeners. Further subscriptions throw `PermissionError`. |

### Permission catalog

Every built-in adapter can be queried (subject to browser support). Request
operations exist for the last column.

| Name | Request operation | Notes |
|---|---|---|
| `geolocation` | `getCurrentPosition()` | Resolves with `GeolocationPosition`; denial resolves as `denied`. |
| `camera` | `getUserMedia({ video: true })` | Caller owns and must stop the stream. |
| `microphone` | `getUserMedia({ audio: true })` | Caller owns and must stop the stream. |
| `notifications` | `Notification.requestPermission()` | Supports legacy callback browsers. |
| `clipboard-read` | `navigator.clipboard.read()` | Resolves with `ClipboardItems`; needs user activation. |
| `clipboard-write` | `navigator.clipboard.writeText(text)` | Requires an explicit `{ text }` payload. |
| `midi` | `requestMIDIAccess({ sysex })` | `sysex: true` triggers the prompt where supported. |
| `push` | `pushManager.subscribe()` | Pass `registration` when no service worker is ready. |
| `persistent-storage` | `navigator.storage.persist()` | Resolves `denied` when persistence is refused. |
| `screen-wake-lock` | `navigator.wakeLock.request('screen')` | Caller owns the sentinel and must `release()`. |
| `local-fonts`, `bluetooth`, `accelerometer`, `gyroscope`, `magnetometer`, `ambient-light-sensor`, `window-management`, `storage-access`, `background-sync` | — | Query through the Permissions API only. |

Descriptors marked as secure-context features report `insecure-context` from
`capability()` on HTTP origins.

## Custom adapters

```ts
import { createPermissionManager } from '@useful-libs/permissions'

const custom = {
  name: 'custom-feature',
  isSupported: () => typeof window !== 'undefined',
  async query() {
    return { state: 'prompt' as const, supported: true as const }
  },
  async request(options: { enabled: boolean }) {
    return { state: 'granted' as const, supported: true as const, value: options.enabled }
  },
}

const manager = createPermissionManager({ adapters: [custom] })
await manager.request('custom-feature', { enabled: true })
```

Adapters receive no arguments at lookup time and must resolve browser globals
inside their methods. `register()` rejects adapters without a name, `query` or
`isSupported`.

## Errors

| Class | When |
|---|---|
| `PermissionError` | Base class; also thrown when subscribing to a closed observer. |
| `PermissionUnsupportedError` | `watch()` cannot observe a descriptor. Exposes `reason`. |
| `PermissionQueryError` | `query()` failed unexpectedly. Preserves `cause`. |
| `PermissionRequestError` | An access operation failed unexpectedly. Preserves `cause`. |
| `PermissionAdapterError` | Invalid, duplicate, or contract-breaking adapter. |

```ts
import { PermissionQueryError } from '@useful-libs/permissions'

try {
  await permissions.query('geolocation')
} catch (error) {
  if (error instanceof PermissionQueryError) {
    console.error(error.permission, error.cause)
  }
}
```

## Browser and security notes

- **Secure contexts:** many APIs require HTTPS or localhost. `capability()`
  checks `globalThis.isSecureContext` but cannot prove an operation will work.
- **User activation:** `request()` calls the underlying API synchronously, so
  clipboard and media calls are not moved out of the gesture.
- **Permissions-Policy / iframes:** a query can report `denied` because of
  embedding policy, not an explicit user decision.
- **Revocation:** the web platform has no portable `revoke()`. This package does
  not expose one. Users revoke access through browser settings.
- **SSR:** no globals are read at import time. Without a browser, queries
  resolve as `unsupported` and `capability()` reports an insecure context.

## License

MIT
