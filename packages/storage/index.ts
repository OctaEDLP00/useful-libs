/**
 * @module @useful-libs/storage
 *
 * Type-safe storage core: adapters, serializers, versions and migrations.
 */

export { createStorage } from './src/core/storage.js'
export { memoryAdapter } from './src/adapters/memory.js'
export { localStorageAdapter } from './src/adapters/localStorage.js'
export { sessionStorageAdapter } from './src/adapters/sessionStorage.js'
export { indexedDBAdapter } from './src/adapters/indexedDB.js'
export { jsonSerializer } from './src/core/serializers.js'
export type * from './src/core/types.js'
