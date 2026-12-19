import { defineConfig } from 'tsdown'

export default defineConfig({
  entry: ['index.ts'],
  format: ['esm'],
  dts: true,
  outDir: '../../build/promise',
  outExtensions: () => ({ js: '.js', dts: '.d.ts' }),
})
