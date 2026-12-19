import { defineConfig } from 'tsdown'

export default defineConfig({
  entry: ['index.ts'],
  format: ['esm'],
  dts: true,
  outDir: '../../build/async-pool',
  outExtensions: () => ({ js: '.js', dts: '.d.ts' }),
})
