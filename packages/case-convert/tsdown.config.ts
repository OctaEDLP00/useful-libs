import { defineConfig } from 'tsdown'

export default defineConfig({
  entry: ['index.ts'],
  format: ['esm'],
  dts: true,
  outDir: '../../build/case-convert',
  outExtensions: () => ({ js: '.js', dts: '.d.ts' }),
})
