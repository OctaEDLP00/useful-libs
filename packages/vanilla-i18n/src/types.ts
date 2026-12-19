/**
 * Generic translation map type.
 *
 * @template Key - Language codes (e.g. `'en' | 'es'`).
 * @template Translate - Translation keys available per language.
 *
 * @example
 * ```ts
 * const ui = {
 *   en: { 'title': 'Hello' },
 *   es: { 'title': 'Hola' },
 * } satisfies UI<'en' | 'es', 'title'>
 * ```
 */
export type UI<Key extends string, Translate extends string> = Record<
  Key,
  Record<Translate, string>
>

/**
 * Union of all translation keys across every language in a translations map.
 *
 * @template Keys - Translations map shape `{ lang: { key: string } }`.
 *
 * @example
 * ```ts
 * type Keys = AllKeys<typeof ui> // 'title' | 'greeting'
 * ```
 */
export type AllKeys<Keys> = { [K in keyof Keys]: keyof Keys[K] }[keyof Keys]
