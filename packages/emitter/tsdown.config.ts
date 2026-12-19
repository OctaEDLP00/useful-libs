import { defineConfig } from 'tsdown'

export default defineConfig({
  entry: ['index.ts'],
  format: ['esm'],
  dts: true,
  outDir: '../../build/emitter',
  outExtensions: () => ({ js: '.js', dts: '.d.ts' }),
})
