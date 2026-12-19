import { defineConfig } from 'tsdown'

export default defineConfig({
  entry: ['index.ts'],
  format: ['esm'],
  dts: true,
  outDir: '../../build/magnifying-glass',
  outExtensions: () => ({ js: '.js', dts: '.d.ts' }),
})
