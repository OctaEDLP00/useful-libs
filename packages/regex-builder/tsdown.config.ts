import { defineConfig } from 'tsdown'

export default defineConfig({
  entry: ['index.ts'],
  format: ['esm'],
  dts: true,
  outDir: '../../build/regex-builder',
  outExtensions: () => ({ js: '.js', dts: '.d.ts' }),
})
