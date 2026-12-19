/** Native permission states reported by the Permissions API. */
type PermissionState = 'granted' | 'denied' | 'prompt'

/** Library-level reason explaining why a permission is unavailable. */
type UnsupportedReason = 'api-unavailable' | 'descriptor-unsupported' | 'environment'

/** Query result for a descriptor that could be resolved. */
interface PermissionQuerySupportedResult {
  /** Current permission state. */
  readonly state: PermissionState
  readonly supported: true
}

/** Query result for a descriptor that could not be resolved in this environment. */
interface PermissionQueryUnsupportedResult {
  readonly state: 'unsupported'
  readonly supported: false
  /** Why the descriptor is unavailable. */
  readonly reason: UnsupportedReason
}

/** Result of {@link PermissionAdapter.query}. */
type PermissionQueryResult = PermissionQuerySupportedResult | PermissionQueryUnsupportedResult

/** Request result after the user (or the browser) granted access. */
interface PermissionRequestGrantedResult<TValue> {
  readonly state: 'granted'
  readonly supported: true
  /** Resource produced by the API-specific access operation. */
  readonly value: TValue
}

/** Request result when access still needs a user decision or was rejected. */
interface PermissionRequestDeferredResult {
  readonly state: 'denied' | 'prompt'
  readonly supported: true
}

/** Request result for a permission this package cannot request. */
interface PermissionRequestUnsupportedResult {
  readonly state: 'unsupported'
  readonly supported: false
  readonly reason: UnsupportedReason
}

/** Result of {@link PermissionManager.request}. */
type PermissionRequestResult<TValue = void> =
  | PermissionRequestGrantedResult<TValue>
  | PermissionRequestDeferredResult
  | PermissionRequestUnsupportedResult

/** Environment requirement an adapter may declare. */
type CapabilityRequirement = 'secure-context'

/** Why a capability check failed. */
type CapabilityReason = 'api-unavailable' | 'insecure-context' | 'environment'

/** Result of {@link PermissionManager.capability}. */
interface CapabilityResult {
  /** Whether the API and its environment requirements are met. */
  readonly supported: boolean
  /** Whether the current context is a secure context. */
  readonly secureContext: boolean
  /** Present when `supported` is `false`. */
  readonly reason?: CapabilityReason
}

/** Normalized permission state reported by `Notification.permission`. */
type NotificationPermissionState = 'default' | 'granted' | 'denied'

/** Options for camera and microphone access requests. */
interface MediaAccessOptions {
  /** Constraints merged over the adapter defaults (`{ video: true }` or `{ audio: true }`). */
  readonly constraints?: MediaStreamConstraints
}

/** Options for clipboard write requests. */
interface ClipboardWriteOptions {
  /** Text written to the clipboard. */
  readonly text: string
}

/** Options for MIDI access requests. */
interface MidiAccessOptions {
  /** Request access to system-exclusive MIDI messages. @default false */
  readonly sysex?: boolean
}

/** Options for push subscription requests. */
interface PushSubscribeOptions {
  /** Must stay `true` in browsers that require it. @default true */
  readonly userVisibleOnly?: boolean
  /** VAPID public key. */
  readonly applicationServerKey?: string | BufferSource
  /** Existing registration. Resolved through `navigator.serviceWorker` when omitted. */
  readonly registration?: ServiceWorkerRegistration
}

/** Request options and value associated with a permission name. */
interface PermissionRequestDefinition<TOptions, TValue> {
  readonly options: TOptions
  readonly value: TValue
}

/** Built-in permissions with an API-specific request operation. */
interface PermissionDefinitions {
  geolocation: PermissionRequestDefinition<PositionOptions, GeolocationPosition>
  camera: PermissionRequestDefinition<MediaAccessOptions, MediaStream>
  microphone: PermissionRequestDefinition<MediaAccessOptions, MediaStream>
  notifications: PermissionRequestDefinition<void, NotificationPermissionState>
  'clipboard-read': PermissionRequestDefinition<void, ClipboardItems>
  'clipboard-write': PermissionRequestDefinition<ClipboardWriteOptions, void>
  midi: PermissionRequestDefinition<MidiAccessOptions, MIDIAccess>
  push: PermissionRequestDefinition<PushSubscribeOptions, PushSubscription>
  'persistent-storage': PermissionRequestDefinition<void, boolean>
  'screen-wake-lock': PermissionRequestDefinition<void, WakeLockSentinel>
}

/** Built-in permissions that can only be queried through the Permissions API. */
type QueryOnlyPermissionName =
  | 'local-fonts'
  | 'bluetooth'
  | 'accelerometer'
  | 'gyroscope'
  | 'magnetometer'
  | 'ambient-light-sensor'
  | 'window-management'
  | 'storage-access'
  | 'background-sync'

/** Name of a built-in permission or feature adapter. */
type PermissionName = keyof PermissionDefinitions | QueryOnlyPermissionName

/**
 * Adapter contract used by the manager.
 *
 * Adapters must resolve browser globals lazily (inside their methods) so the
 * package stays safe to import during SSR or in Node.js.
 */
interface PermissionAdapter<
  TName extends string = string,
  TRequestOptions = unknown,
  TRequestValue = unknown,
> {
  /** Stable permission or feature identifier. */
  readonly name: TName
  /** Extra environment requirements checked by `capability()`. */
  readonly requirements?: readonly CapabilityRequirement[]
  /** Checks whether the adapter can operate in the current environment. */
  isSupported(): boolean
  /** Queries permission state without prompting the user. */
  query(): Promise<PermissionQueryResult>
  /** Optional API-specific access operation. */
  request?(options: TRequestOptions): Promise<PermissionRequestResult<TRequestValue>>
  /** Optional subscription to permission changes. */
  watch?(listener: (result: PermissionQueryResult) => void): Promise<() => void>
}

/** Options accepted by {@link PermissionRegistry.register}. */
interface RegisterPermissionOptions {
  /** Replace an adapter already registered under the same name. @default false */
  readonly replace?: boolean
}

/** Mutable adapter registry. */
interface PermissionRegistry {
  /**
   * Registers an adapter.
   *
   * @throws {PermissionAdapterError} When the adapter is invalid or the name is taken.
   */
  register(adapter: PermissionAdapter, options?: RegisterPermissionOptions): void
  /** Removes an adapter, returning whether it existed. */
  unregister(name: string): boolean
  /** Whether an adapter is registered under `name`. */
  has(name: string): boolean
  /** Returns the registered adapter, if any. */
  getAdapter(name: string): PermissionAdapter | undefined
  /** Registered names in insertion order. */
  names(): Array<string>
  /** Removes every adapter. */
  clear(): void
}

/** Options for {@link PermissionManager.queryMany}. */
interface QueryManyOptions {
  /** Run queries one after another instead of in parallel. @default false */
  readonly sequential?: boolean
}

/** Options for {@link PermissionObserver.subscribe}. */
interface ObserveOptions {
  /** Emit the current snapshot right away. @default true */
  readonly immediate?: boolean
}

/** Listener notified when a watched permission changes. */
type PermissionListener = (result: PermissionQueryResult) => void

/** Combined observer returned by {@link PermissionManager.observe}. */
interface PermissionObserver {
  /** Current state of every observed permission. */
  readonly states: Readonly<Record<string, PermissionQueryResult>>
  /**
   * Subscribes to snapshots. Emits an initial snapshot unless
   * `options.immediate` is `false`.
   *
   * @returns Unsubscribe function.
   */
  subscribe(
    listener: (states: Readonly<Record<string, PermissionQueryResult>>) => void,
    options?: ObserveOptions,
  ): () => void
  /** Stops every underlying subscription and clears listeners. */
  close(): void
}

/** Public orchestration API. */
interface PermissionManager {
  /** Registers an adapter. See {@link PermissionRegistry.register}. */
  register(adapter: PermissionAdapter, options?: RegisterPermissionOptions): void
  /** Removes an adapter, returning whether it existed. */
  unregister(name: string): boolean
  /** Whether an adapter is registered under `name`. */
  has(name: string): boolean
  /** Returns the registered adapter, if any. */
  getAdapter(name: string): PermissionAdapter | undefined
  /** Registered names in insertion order. */
  names(): Array<string>
  /**
   * Queries one permission without prompting.
   *
   * Unknown or unsupported descriptors resolve to an `unsupported` result;
   * unexpected browser failures throw {@link PermissionQueryError}.
   */
  query(name: string): Promise<PermissionQueryResult>
  /**
   * Queries several permissions, preserving the input keys. Unsupported
   * descriptors resolve individually instead of failing the whole batch.
   */
  queryMany(
    names: readonly string[],
    options?: QueryManyOptions,
  ): Promise<Record<string, PermissionQueryResult>>
  /**
   * Performs the API-specific access operation for a permission.
   *
   * Resolves with an `unsupported` result when the permission has no request
   * operation through this package.
   */
  request<K extends keyof PermissionDefinitions>(
    name: K,
    options?: PermissionDefinitions[K]['options'],
  ): Promise<PermissionRequestResult<PermissionDefinitions[K]['value']>>
  request<TValue = unknown>(
    name: string,
    options?: unknown,
  ): Promise<PermissionRequestResult<TValue>>
  /**
   * Watches permission changes. Emits only when the state changes.
   *
   * @throws {PermissionUnsupportedError} When the descriptor cannot be observed.
   */
  watch(name: string, listener: PermissionListener): Promise<() => void>
  /** Observes several permissions through a combined observer. */
  observe(names: readonly string[], options?: ObserveOptions): Promise<PermissionObserver>
  /** Checks API availability and environment requirements. */
  capability(name: string): CapabilityResult
  /** Shorthand for `capability(name).supported`. */
  isSupported(name: string): boolean
}

export type {
  PermissionState,
  UnsupportedReason,
  PermissionQuerySupportedResult,
  PermissionQueryUnsupportedResult,
  PermissionQueryResult,
  PermissionRequestGrantedResult,
  PermissionRequestDeferredResult,
  PermissionRequestUnsupportedResult,
  PermissionRequestResult,
  CapabilityRequirement,
  CapabilityReason,
  CapabilityResult,
  NotificationPermissionState,
  MediaAccessOptions,
  ClipboardWriteOptions,
  MidiAccessOptions,
  PushSubscribeOptions,
  PermissionRequestDefinition,
  PermissionDefinitions,
  QueryOnlyPermissionName,
  PermissionName,
  PermissionAdapter,
  RegisterPermissionOptions,
  PermissionRegistry,
  QueryManyOptions,
  ObserveOptions,
  PermissionListener,
  PermissionObserver,
  PermissionManager,
}
