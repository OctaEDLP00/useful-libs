# @useful-libs/permissions

A TypeScript-first, zero-dependency library for querying, observing, and coordinating browser permissions and Web API capabilities through a consistent interface.

> **Status:** Implemented (phases 1–4). The API may still evolve before the first stable release; browser integration tests (phase 5) are pending.

## Table of contents

- [Overview](#overview)
- [Goals](#goals)
- [Non-goals](#non-goals)
- [Core concepts](#core-concepts)
- [Installation](#installation)
- [Quick start](#quick-start)
- [API](#api)
  - [Query a permission](#query-a-permission)
  - [Request access](#request-access)
  - [Watch permission changes](#watch-permission-changes)
  - [Check capabilities](#check-capabilities)
  - [Query multiple permissions](#query-multiple-permissions)
  - [Observe multiple permissions](#observe-multiple-permissions)
- [Permission catalog](#permission-catalog)
- [Architecture](#architecture)
- [Adapters](#adapters)
- [Custom adapters and registry](#custom-adapters-and-registry)
- [Errors](#errors)
- [Browser and security considerations](#browser-and-security-considerations)
- [Testing strategy](#testing-strategy)
- [Relationship with other useful-libs packages](#relationship-with-other-useful-libs-packages)
- [Roadmap](#roadmap)
- [References](#references)

## Overview

Browser APIs do not share one universal permission workflow.

Some APIs expose permission state through the [Permissions API](https://developer.mozilla.org/en-US/docs/Web/API/Permissions_API). Some expose their own request or status methods. Others require a user gesture, a direct API call, or a browser-specific prompt. Some capabilities have no permission prompt at all.

`@useful-libs/permissions` aims to provide one predictable interface over these differences without pretending that every browser API behaves the same way.

The package separates three questions:

1. **Permission:** Is this context currently allowed to use a feature?
2. **Capability:** Does this environment expose the API and the required functionality?
3. **Access operation:** What API-specific action, if any, must be performed to trigger a permission prompt or access the feature?

The package coordinates permission-related behavior. It is not intended to replace feature-specific packages that perform clipboard, geolocation, storage, media, or other operations.

## Goals

- Provide a consistent, typed API for querying supported browser permission descriptors.
- Expose permission state changes where the browser supports them.
- Provide explicit, API-specific request operations only where a real request mechanism exists.
- Detect API availability and relevant environment constraints.
- Normalize errors and results without hiding browser behavior.
- Support adapters for APIs with non-standard or API-specific permission flows.
- Allow applications and other packages to register custom adapters.
- Avoid runtime dependencies.
- Work with TypeScript while remaining usable from JavaScript.
- Avoid accessing browser globals during module evaluation, so importing the package is safe in non-browser environments.

## Non-goals

- Implement every Web API.
- Guarantee that every permission can be queried in every browser.
- Create a universal `request()` operation that behaves identically for all APIs.
- Bypass user activation, secure-context, Permissions-Policy, iframe, or browser restrictions.
- Automatically open browser settings or revoke user permissions.
- Infer that an API is usable merely because its global object exists.
- Replace feature-specific packages such as `clipboard` or `storage`.

## Core concepts

### Permission state

The standard Permissions API exposes these states:

| State | Meaning |
| --- | --- |
| `granted` | The current context has permission. |
| `denied` | The current context is not allowed to use the feature. |
| `prompt` | A user decision or another API-specific condition may be required. |

A `prompt` state does **not** mean that the Permissions API itself can display a prompt. The prompt is triggered by the relevant feature API, according to that API's rules.

The package may also use a library-level result such as `unsupported` when a permission descriptor is not queryable in the current environment. This is not a native `PermissionState`.

### Permission queryability

A permission is queryable when the browser accepts its descriptor through `navigator.permissions.query()`.

A browser may implement an API but not support querying its permission descriptor. For example, support for `clipboard-read` and `clipboard-write` differs between Chromium-based browsers, Firefox, and Safari.

### Requestability

A permission is requestable when the underlying API exposes a documented operation that can trigger the relevant browser authorization flow.

Examples:

- Notifications: `Notification.requestPermission()`.
- Camera and microphone: `navigator.mediaDevices.getUserMedia()`.
- Geolocation: `navigator.geolocation.getCurrentPosition()` or `watchPosition()`.
- Clipboard: `navigator.clipboard.read()` or `writeText()`, subject to browser-specific restrictions.

The request operation is not necessarily a standalone permission prompt. It may perform the actual feature operation and return a resource or data.

### Capability

A capability describes whether an API or feature is available in the current environment. Capability detection is distinct from permission state.

For example:

- `camera` API unavailable: capability is unsupported.
- Camera API available, permission denied: capability exists, but access is denied.
- Camera API available, permission prompt required: capability exists, but access may require user interaction.

Capability detection should be conservative. A global constructor being present does not prove that an operation will succeed.

## Installation

The package name is proposed:

```bash
pnpm add @useful-libs/permissions
```

Other package managers:

```bash
npm install @useful-libs/permissions
yarn add @useful-libs/permissions
bun add @useful-libs/permissions
```

## Quick start

The following examples describe the proposed API:

```ts
import { permissions } from '@useful-libs/permissions'

// Query a permission without triggering a prompt.
const result = await permissions.query('geolocation')

console.log(result.state)
// 'granted' | 'denied' | 'prompt' | 'unsupported'

// Check whether an API is exposed in this environment.
const supported = permissions.isSupported('geolocation')

console.log(supported)

// Watch for permission state changes.
const unsubscribe = await permissions.watch('geolocation', (state) => {
  console.log('Geolocation permission:', state)
})

// Stop watching when it is no longer needed.
unsubscribe()
```

The exact names and return types are design proposals, not a claim that this package has already been implemented.

## API

### Query a permission

```ts
const result = await permissions.query('camera')

if (result.state === 'granted') {
  // The current context has camera permission.
}

if (result.state === 'prompt') {
  // The relevant API may require user interaction or authorization.
}

if (result.state === 'denied') {
  // Access is currently denied.
}

if (result.state === 'unsupported') {
  // This permission descriptor could not be queried here.
}
```

A query should never trigger a permission prompt.

Suggested result shape:

```ts
type PermissionState = 'granted' | 'denied' | 'prompt'

type PermissionQueryResult =
  | {
      state: PermissionState
      supported: true
    }
  | {
      state: 'unsupported'
      supported: false
      reason?: 'api-unavailable' | 'descriptor-unsupported' | 'environment'
    }
```

The implementation should distinguish an unsupported descriptor from an unavailable Permissions API where practical. It should not silently convert every exception into `denied`.

### Request access

A universal request operation is misleading because the web platform does not define one generic `Permissions.request()` method for web pages.

A possible high-level API is:

```ts
const result = await permissions.request('notifications')
```

The adapter for `notifications` may call `Notification.requestPermission()`.

For media devices, a request requires constraints and returns a `MediaStream`, so a generic permission request cannot safely invent those arguments. A feature-specific operation could instead be exposed:

```ts
const stream = await permissions.request('camera', {
  constraints: {
    video: true,
    audio: false
  }
})
```

Alternatively, keep access operations out of the permission manager and let feature packages perform them:

```ts
const result = await permissions.query('camera')

// The media package performs getUserMedia() after a user action.
```

**Design recommendation:** make `query()` and `watch()` the stable cross-API primitives. Treat `request()` as an optional adapter capability with API-specific options and return types. Never claim that a queryable permission is necessarily requestable through this package.

### Watch permission changes

```ts
const unsubscribe = await permissions.watch('microphone', (state) => {
  console.log(state)
})

// Later:
unsubscribe()
```

This should use `PermissionStatus` change events when available.

The returned unsubscribe function should remove event listeners and release references. If the browser cannot observe a descriptor, the method should return a documented unsupported result or throw a typed error; the final choice should be consistent across the package.

### Check capabilities

Permission state and API availability should be separate concepts.

```ts
const capability = permissions.capability('bluetooth')

if (!capability.supported) {
  console.log('Web Bluetooth is unavailable')
}
```

A possible capability result:

```ts
type CapabilityResult = {
  supported: boolean
  secureContext: boolean
  reason?: 'api-unavailable' | 'insecure-context' | 'environment'
}
```

Some APIs have additional requirements, such as transient user activation, document visibility, top-level browsing context, or Permissions-Policy. Those conditions should be reported only when the package can reliably detect them.

`isSupported()` may be a shorthand:

```ts
if (permissions.isSupported('geolocation')) {
  // The Geolocation API is exposed.
}
```

The name `isSupported()` should clearly mean API capability, not permission granted.

### Query multiple permissions

```ts
const results = await permissions.queryMany([
  'geolocation',
  'camera',
  'microphone'
])

for (const [name, result] of Object.entries(results)) {
  console.log(name, result.state)
}
```

Recommended behavior:

- Preserve the input keys in the result.
- Do not fail the entire operation because one descriptor is unsupported.
- Return an individual result for each permission.
- Avoid parallelizing operations if an adapter documents a reason not to do so.

### Observe multiple permissions

A higher-level observer can combine individual permission subscriptions:

```ts
const observer = await permissions.observe([
  'camera',
  'microphone',
  'geolocation'
])

const unsubscribe = observer.subscribe((states) => {
  console.log(states)
})

// Stop all underlying subscriptions.
unsubscribe()
```

This is useful for permission dashboards and application settings screens.

The observer should document whether it emits an initial snapshot immediately and how it handles unsupported descriptors.

## Permission catalog

The following catalog is a starting point, not a promise of universal browser support.

| Feature | Permission descriptor | Queryability / notes |
| --- | --- | --- |
| Geolocation | `geolocation` | Commonly queryable. |
| Camera | `camera` | Query support varies by browser. |
| Microphone | `microphone` | Query support varies by browser. |
| Notifications | `notifications` | Queryable in supporting browsers; has its own request method. |
| Clipboard read | `clipboard-read` | Browser-specific; not uniformly supported. |
| Clipboard write | `clipboard-write` | Browser-specific; user activation may be required. |
| MIDI | `midi` | Descriptor may accept `sysex` options. |
| Push | `push` | Descriptor may accept `userVisibleOnly`; support varies. |
| Persistent storage | `persistent-storage` | Queryable in supporting browsers; `navigator.storage.persist()` is a separate operation. |
| Screen wake lock | `screen-wake-lock` | Query support varies; acquiring a lock is a separate operation. |
| Local fonts | `local-fonts` | Browser-specific. |
| Bluetooth | `bluetooth` | Browser-specific and often constrained by secure context and user activation. |
| Accelerometer | `accelerometer` | Sensor permission support varies. |
| Gyroscope | `gyroscope` | Sensor permission support varies. |
| Magnetometer | `magnetometer` | Sensor permission support varies. |
| Ambient light sensor | `ambient-light-sensor` | Limited availability. |
| Window management | `window-management` | Browser-specific. |
| Storage access | `storage-access` | Context- and browser-dependent. |
| Background sync | `background-sync` | Permission behavior is not equivalent to a user-facing prompt. |

Do not assume that a descriptor listed here is supported by every browser. `navigator.permissions.query()` rejects with a `TypeError` when a permission name or descriptor is unsupported.

Some Web APIs do not expose a separately queryable permission. They may still be usable, require a user gesture, or be governed by browser policy.

## Architecture

A possible source layout:

```text
permissions/
├── src/
│   ├── core/
│   │   ├── manager.ts
│   │   ├── registry.ts
│   │   ├── types.ts
│   │   ├── errors.ts
│   │   └── results.ts
│   │
│   ├── adapters/
│   │   ├── permissions-api.ts
│   │   ├── geolocation.ts
│   │   ├── media.ts
│   │   ├── notifications.ts
│   │   ├── clipboard.ts
│   │   ├── midi.ts
│   │   └── storage.ts
│   │
│   ├── capabilities/
│   │   ├── browser.ts
│   │   ├── secure-context.ts
│   │   └── index.ts
│   │
│   ├── utils/
│   │   └── environment.ts
│   │
│   └── index.ts
│
├── tests/
│   ├── manager.test.ts
│   ├── registry.test.ts
│   ├── query.test.ts
│   ├── watch.test.ts
│   └── adapters/
│
├── package.json
├── tsconfig.json
└── README.md
```

### Core responsibilities

- `manager.ts`: public orchestration API.
- `registry.ts`: adapter registration and lookup.
- `types.ts`: public and internal contracts.
- `errors.ts`: typed errors.
- `results.ts`: normalized result types.
- `permissions-api.ts`: adapter around `navigator.permissions.query()`.
- Feature adapters: API-specific behavior that cannot be represented by the generic Permissions API adapter.
- `capabilities/`: checks for browser API availability and environment requirements.

The core should not import feature implementations unnecessarily. Adapters should be independently testable and should not access browser globals at module import time.

## Adapters

Adapters isolate differences between Web APIs.

A proposed base contract:

```ts
export type PermissionState = 'granted' | 'denied' | 'prompt'

export type PermissionQueryResult =
  | {
      state: PermissionState
      supported: true
    }
  | {
      state: 'unsupported'
      supported: false
      reason?: string
    }

export interface PermissionAdapter<TName extends string = string> {
  /** Stable permission or feature identifier. */
  readonly name: TName

  /** Checks whether the adapter can operate in the current environment. */
  isSupported(): boolean

  /** Queries permission state without prompting the user. */
  query(): Promise<PermissionQueryResult>

  /** Optional API-specific permission request operation. */
  request?(
    options?: unknown
  ): Promise<unknown>

  /** Optional subscription to permission changes. */
  watch?(
    listener: (result: PermissionQueryResult) => void
  ): Promise<() => void>
}
```

This is a starting point. A production implementation should avoid `unknown` at public call sites where possible. It can use typed adapter definitions or generics to associate request options and results with each permission name.

### Generic Permissions API adapter

For descriptors supported by `navigator.permissions.query()`, a shared adapter can:

1. Check that `navigator` and `navigator.permissions` are available.
2. Call `navigator.permissions.query({ name })`.
3. Normalize `PermissionStatus.state`.
4. Listen to the `change` event.
5. Remove the listener when unsubscribed.
6. Treat unsupported descriptors as unsupported, not denied.

Some permission descriptors accept additional fields. The adapter should allow typed descriptor options where required, for example `midi.sysex` and `push.userVisibleOnly`.

### API-specific adapters

Use dedicated adapters when an API has its own permission mechanism or requires additional context.

Examples:

- Notifications adapter: `Notification.permission` and `Notification.requestPermission()`.
- Media adapter: `getUserMedia()` with explicit media constraints.
- Geolocation adapter: `getCurrentPosition()` or `watchPosition()` with options and callbacks.
- Clipboard adapter: actual `read()` / `write()` operations with user activation requirements.
- Storage adapter: `navigator.storage.persist()` and `persisted()`.

Do not make the generic permission adapter perform feature operations implicitly.

## Custom adapters and registry

An extensible registry allows consumers and other packages to register adapters:

```ts
import { permissions } from '@useful-libs/permissions'

const customAdapter = {
  name: 'custom-feature',

  isSupported() {
    return typeof window !== 'undefined'
  },

  async query() {
    return {
      state: 'prompt' as const,
      supported: true as const
    }
  }
}

permissions.register(customAdapter)

const result = await permissions.query('custom-feature')
```

The final API should validate duplicate names and define whether registration replaces an existing adapter or throws.

Possible registry methods:

```ts
permissions.register(adapter)
permissions.unregister('custom-feature')
permissions.has('custom-feature')
permissions.getAdapter('custom-feature')
```

Avoid a mutable global registry if it causes cross-test contamination or makes multiple application instances interfere with one another. Consider exporting a factory such as `createPermissionManager()` in addition to a default singleton.

## Errors

Errors should describe actual failures and preserve the original cause.

Possible error classes:

- `PermissionError`: base error.
- `PermissionUnsupportedError`: the permission descriptor or adapter is unavailable.
- `PermissionQueryError`: querying failed.
- `PermissionRequestError`: an API-specific request failed.
- `PermissionAdapterError`: an adapter failed or violated its contract.

Example:

```ts
export class PermissionError extends Error {
  constructor(message = 'Permission operation failed', options?: ErrorOptions) {
    super(message, options)

    this.name = 'PermissionError'
  }
}

export class PermissionUnsupportedError extends PermissionError {
  constructor(message = 'Permission is not supported', options?: ErrorOptions) {
    super(message, options)

    this.name = 'PermissionUnsupportedError'
  }
}
```

Use `ErrorOptions` and `cause` to preserve the original browser exception. Do not overwrite `stack` or set `cause` to an empty string. Native `Error` instances manage their stack where the runtime supports it.

The package should decide consistently which failures are represented as result values and which are thrown. Unsupported descriptors are often more useful as a discriminated result; unexpected operational failures may be thrown as typed errors.

## Browser and security considerations

### Secure contexts

Many powerful Web APIs are available only in secure contexts, generally HTTPS or localhost during development. Check `globalThis.isSecureContext` where relevant, but do not assume that this single check proves an API operation will succeed.

### User activation

Some operations require transient user activation. A request wrapper must not defer or move the actual API call in a way that loses the user's gesture.

For example, clipboard access may require a click or another qualifying interaction. Camera access is generally initiated through `getUserMedia()`.

### Permissions Policy and embedding

An iframe may be restricted by the document's Permissions Policy. A permission query can report `denied` because of policy restrictions, even when the user has not explicitly denied the feature.

### Browser differences

Permission descriptors and request behavior differ between Chromium, Firefox, and Safari. Never hardcode a browser-wide assumption based only on the existence of `navigator.permissions`.

### Server-side rendering

The package should be safe to import in Node.js, build tools, and SSR environments.

- Do not access `window`, `document`, or `navigator` at module scope.
- Resolve the environment when a method is called.
- Return a documented unsupported result or throw a typed environment error when called without a browser context.
- Keep capability checks deterministic and testable.

### Permission revocation

The web Permissions API does not provide a generally supported `revoke()` method. Users typically manage revocation through browser settings. Do not expose a misleading `permissions.revoke()` API.

## Testing strategy

Use unit tests with mocked browser interfaces and a smaller set of real-browser integration tests.

### Unit tests

- Permissions API unavailable.
- Supported descriptor returns `granted`, `denied`, or `prompt`.
- Unsupported descriptor rejects.
- `PermissionStatus` emits a `change` event.
- Unsubscribe removes listeners.
- Adapter registration, duplicate registration, and removal.
- Multiple queries preserve all results, including unsupported ones.
- API-specific request errors preserve `cause`.
- Importing the package does not access browser globals.

### Browser integration tests

Use Playwright or an equivalent browser automation tool to validate behavior in Chromium, Firefox, and WebKit where practical.

Test:

- Secure and insecure contexts where the environment permits.
- Permission state overrides where supported by the test browser.
- User-activation-dependent APIs through real interactions.
- Iframe and Permissions-Policy restrictions.
- Browser-specific descriptor support.

Avoid tests that depend on a real user accepting a native permission prompt. Prefer browser automation permission controls and isolated test contexts.

## Relationship with other useful-libs packages

Keep package responsibilities separate:

| Package | Responsibility |
| --- | --- |
| `@useful-libs/permissions` | Query, observe, and coordinate permission state and browser capabilities. |
| `@useful-libs/clipboard` | Read and write clipboard content. |
| `@useful-libs/storage` | Storage abstractions and persistence operations. |
| `@useful-libs/dom` | DOM utilities and browser abstractions. |

Feature packages should work independently. They may optionally integrate with `@useful-libs/permissions`, but the permissions package should not become a dependency of every feature package by default.

For example, a clipboard package can attempt a supported clipboard operation and report its own errors. An application may separately query clipboard permission state to improve its user interface.

## Roadmap

### Phase 1 — Core

- [x] Define public permission and capability types.
- [x] Implement environment-safe permission manager.
- [x] Implement adapter registry.
- [x] Implement generic Permissions API querying.
- [x] Normalize unsupported descriptors and browser errors.
- [x] Add unit tests.

### Phase 2 — Observation

- [x] Implement `watch()`.
- [x] Implement `queryMany()`.
- [x] Implement `observe()` for multiple permissions.
- [x] Ensure all subscriptions have reliable cleanup.

### Phase 3 — API-specific adapters

- [x] Notifications.
- [x] Geolocation.
- [x] Camera and microphone.
- [x] Clipboard.
- [x] MIDI and Push.
- [x] Persistent storage and Screen Wake Lock.
- [x] Document each adapter's request semantics and limitations.

### Phase 4 — Capabilities

- [x] API availability checks.
- [x] Secure-context checks.
- [x] Optional environment requirement metadata.
- [x] Clear separation between capability and permission state.

### Phase 5 — Release

- [ ] Browser integration tests.
- [ ] API documentation and examples.
- [ ] Compatibility matrix.
- [x] Package exports and type declarations.
- [ ] Release initial stable version.

## References

- [MDN — Permissions API](https://developer.mozilla.org/en-US/docs/Web/API/Permissions_API)
- [MDN — Permissions.query()](https://developer.mozilla.org/en-US/docs/Web/API/Permissions/query)
- [MDN — Using the Permissions API](https://developer.mozilla.org/en-US/docs/Web/API/Permissions_API/Using_the_Permissions_API)
- [MDN — Clipboard API](https://developer.mozilla.org/en-US/docs/Web/API/Clipboard_API)
- [W3C — Permissions](https://www.w3.org/TR/permissions/)
- [MDN — MediaDevices.getUserMedia()](https://developer.mozilla.org/en-US/docs/Web/API/MediaDevices/getUserMedia)
- [MDN — Notifications.requestPermission()](https://developer.mozilla.org/en-US/docs/Web/API/Notification/requestPermission_static)

---

## License

[MIT](LICENSE) © useful-libs
