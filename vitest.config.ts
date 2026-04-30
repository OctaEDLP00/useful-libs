/// <reference types="vitest/config" />
import { defineConfig } from 'vitest/config'

export default defineConfig({
  test: {
    projects: ['packages/test/**/*'],
    globals: true,
    environment: 'node',
    include: ['packages/tests/**/*.test.ts'],
  },
})
