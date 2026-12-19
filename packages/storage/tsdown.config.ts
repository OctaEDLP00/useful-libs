import { defineConfig } from 'tsdown'

export default defineConfig({
  entry: ['./index.ts', './zod.ts', './valibot.ts', './arktype.ts'],
  format: ['esm'],
  dts: true,
  outDir: '../../build/storage',
  outExtensions: () => ({ js: '.js', dts: '.d.ts' }),
})
