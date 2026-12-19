import type { StorageAdapter } from '../core/types.js'

/** Options accepted by {@link indexedDBAdapter}. */
export interface IndexedDBAdapterOptions {
  /** Database name. @default 'useful-libs' */
  db?: string
  /** Object store name. @default 'kv' */
  store?: string
}

/** Minimal IndexedDB surface the adapter relies on (no DOM lib needed). */
interface IDBRequestLike<T> {
  result: T
  error: unknown
  onsuccess: (() => void) | null
  onerror: (() => void) | null
}

interface IDBObjectStoreLike {
  get(key: unknown): IDBRequestLike<unknown>
  put(value: unknown, key: unknown): IDBRequestLike<unknown>
  delete(key: unknown): IDBRequestLike<unknown>
}

interface IDBTransactionLike {
  objectStore(name: string): IDBObjectStoreLike
}

interface IDBDatabaseLike {
  readonly objectStoreNames: { contains(name: string): boolean }
  createObjectStore(name: string): void
  transaction(store: string, mode: 'readonly' | 'readwrite'): IDBTransactionLike
}

interface IDBOpenRequestLike extends IDBRequestLike<IDBDatabaseLike> {
  onupgradeneeded: (() => void) | null
}

interface IDBFactoryLike {
  open(name: string, version?: number): IDBOpenRequestLike
}

function getFactory(): IDBFactoryLike {
  const factory = (globalThis as Record<string, unknown>).indexedDB as IDBFactoryLike | undefined
  if (!factory || typeof factory.open !== 'function') {
    throw new Error('IndexedDB is not available in this environment')
  }
  return factory
}

function request<T>(req: IDBRequestLike<T>): Promise<T> {
  return new Promise<T>((resolve, reject) => {
    req.onsuccess = () => resolve(req.result)
    req.onerror = () => reject(req.error ?? new Error('IndexedDB request failed'))
  })
}

/**
 * Async browser adapter over IndexedDB (larger persistence).
 *
 * Opens one connection per adapter instance and creates the object
 * store on first use.
 *
 * @param options - Database and store names.
 * @throws {Error} When IndexedDB is unavailable (SSR, Node without a shim).
 * @example
 * ```ts
 * const storage = createStorage({ adapter: indexedDBAdapter({ db: 'app' }) })
 * ```
 */
export function indexedDBAdapter(options: IndexedDBAdapterOptions = {}): StorageAdapter {
  const factory = getFactory()
  const dbName = options.db ?? 'useful-libs'
  const storeName = options.store ?? 'kv'

  const connection: Promise<IDBDatabaseLike> = new Promise((resolve, reject) => {
    const req = factory.open(dbName, 1)
    req.onupgradeneeded = () => {
      const db = req.result
      if (!db.objectStoreNames.contains(storeName)) db.createObjectStore(storeName)
    }
    req.onsuccess = () => resolve(req.result)
    req.onerror = () => reject(req.error ?? new Error(`IndexedDB open failed for "${dbName}"`))
  })

  async function transact<T>(
    mode: 'readonly' | 'readwrite',
    op: (store: IDBObjectStoreLike) => IDBRequestLike<T>,
  ): Promise<T> {
    const db = await connection
    return request(op(db.transaction(storeName, mode).objectStore(storeName)))
  }

  return {
    async get(key: string): Promise<string | null> {
      const value = await transact('readonly', store => store.get(key))
      return value === undefined ? null : (value as string)
    },
    async set(key: string, value: string): Promise<void> {
      await transact('readwrite', store => store.put(value, key))
    },
    async remove(key: string): Promise<void> {
      await transact('readwrite', store => store.delete(key))
    },
  }
}
