import { defineConfig } from 'tsdown'

export default defineConfig({
  entry: ['index.ts'],
  format: ['esm'],
  dts: true,
  outDir: '../../build/uri',
  outExtensions: () => ({ js: '.js', dts: '.d.ts' }),
})
