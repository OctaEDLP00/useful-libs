import { defineConfig } from 'tsdown'

export default defineConfig({
  entry: ['index.ts'],
  format: ['esm'],
  dts: true,
  outDir: '../../build/b2',
  outExtensions: () => ({ js: '.js', dts: '.d.ts' }),
})
