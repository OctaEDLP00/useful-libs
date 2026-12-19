import { defineConfig } from 'tsdown'

export default defineConfig({
  entry: ['index.ts'],
  format: ['esm'],
  dts: true,
  outDir: '../../build/state-machine',
  outExtensions: () => ({ js: '.js', dts: '.d.ts' }),
})
