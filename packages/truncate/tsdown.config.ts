import { defineConfig } from 'tsdown'

export default defineConfig({
  entry: ['index.ts'],
  format: ['esm'],
  dts: true,
  outDir: '../../build/truncate',
  outExtensions: () => ({ js: '.js', dts: '.d.ts' }),
})
