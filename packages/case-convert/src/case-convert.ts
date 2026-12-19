import type { CaseStyle } from './types.js'

function splitWords(text: string): Array<string> {
  return text
    .replace(/([a-z0-9])([A-Z])/g, '$1 $2')
    .replace(/([A-Z]+)([A-Z][a-z])/g, '$1 $2')
    .split(/[^a-zA-Z0-9]+/)
    .filter(Boolean)
}

function cap(word: string): string {
  return word.charAt(0).toUpperCase() + word.slice(1).toLowerCase()
}

/**
 * Converts text to `camelCase`.
 *
 * @param text - Text in any common case (`kebab`, `snake`, `Pascal`, `camel`, spaced).
 * @returns The text in `camelCase` (`''` when no words remain).
 * @example
 * ```ts
 * toCamel('foo-bar_baz qux') // 'fooBarBazQux'
 * ```
 */
export function toCamel(text: string): string {
  return splitWords(text)
    .map((word, i) => (i === 0 ? word.toLowerCase() : cap(word)))
    .join('')
}

/**
 * Converts text to `PascalCase`.
 *
 * @param text - Text in any common case.
 * @returns The text in `PascalCase` (`''` when no words remain).
 * @example
 * ```ts
 * toPascal('foo-bar_baz qux') // 'FooBarBazQux'
 * ```
 */
export function toPascal(text: string): string {
  return splitWords(text).map(cap).join('')
}

/**
 * Converts text to `snake_case`.
 *
 * @param text - Text in any common case.
 * @returns The text in `snake_case` (`''` when no words remain).
 * @example
 * ```ts
 * toSnake('foo-bar_baz qux') // 'foo_bar_baz_qux'
 * ```
 */
export function toSnake(text: string): string {
  return splitWords(text)
    .map(word => word.toLowerCase())
    .join('_')
}

/**
 * Converts text to `kebab-case`.
 *
 * @param text - Text in any common case.
 * @returns The text in `kebab-case` (`''` when no words remain).
 * @example
 * ```ts
 * toKebab('foo-bar_baz qux') // 'foo-bar-baz-qux'
 * ```
 */
export function toKebab(text: string): string {
  return splitWords(text)
    .map(word => word.toLowerCase())
    .join('-')
}

/**
 * Converts text to `CONSTANT_CASE`.
 *
 * @param text - Text in any common case.
 * @returns The text in `CONSTANT_CASE` (`''` when no words remain).
 * @example
 * ```ts
 * toConstant('foo-bar_baz qux') // 'FOO_BAR_BAZ_QUX'
 * ```
 */
export function toConstant(text: string): string {
  return splitWords(text)
    .map(word => word.toUpperCase())
    .join('_')
}

/**
 * Converts text to the given {@link CaseStyle}.
 *
 * @param style - Target case style.
 * @param text - Text in any common case.
 * @returns The converted text.
 * @example
 * ```ts
 * convertCase('snake', 'foo bar') // 'foo_bar'
 * ```
 */
export function convertCase(style: CaseStyle, text: string): string {
  switch (style) {
    case 'camel':
      return toCamel(text)
    case 'pascal':
      return toPascal(text)
    case 'snake':
      return toSnake(text)
    case 'kebab':
      return toKebab(text)
    case 'constant':
      return toConstant(text)
  }
}
