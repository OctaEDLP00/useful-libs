// tests/setup.ts
import { afterEach } from 'vitest'

afterEach(() => {
  delete (process as any).env.NO_COLOR
})
