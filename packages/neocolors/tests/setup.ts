// tests/setup.ts
import { afterEach } from 'vitest'

afterEach(() => {
  delete process.env['NO_COLOR']
})
