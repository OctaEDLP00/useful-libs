import { defineConfig } from 'tsdown'

export default defineConfig({
  entry: ['index.ts'],
  format: ['esm'],
  dts: true,
  outDir: '../../build/mime',
  outExtensions: () => ({ js: '.js', dts: '.d.ts' }),
})
