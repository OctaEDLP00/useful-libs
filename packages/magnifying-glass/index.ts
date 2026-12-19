/**
 * Side-effect entry that registers the `<magnifying-glass>` custom element.
 *
 * Importing this module defines the web component so it can be used directly
 * in HTML:
 *
 * ```html
 * <script type="module">
 *   import '@useful-libs/magnifying-glass'
 * </script>
 * <magnifying-glass src="/photo.jpg" zoom="2"></magnifying-glass>
 * ```
 */
export * from './src/magnifying-glass.js'
export type * from './src/magnifying.js'
export type * from './src/global.js'
