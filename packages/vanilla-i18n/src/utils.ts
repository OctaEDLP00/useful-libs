/**
 * Creates a translation function `t(key)` for the given language.
 *
 * @template T - Translations map shape `{ lang: { key: string } }`.
 * @param translations - The full translations map.
 * @param defaultLang - Fallback language key when a key is missing.
 * @param lang - Active language key.
 * @returns A function that takes a translation key and returns the translated string.
 *
 * @example
 * ```ts
 * const t = useTranslation(ui, 'en', 'es')
 * t('title') // "Título"
 * ```
 */
export function useTranslation<T extends Record<string, Record<string, string>>>(
  translations: T,
  defaultLang: keyof T,
  lang: keyof T,
) {
  type Key = { [K in keyof T]: keyof T[K] }[keyof T]

  return (key: Key): string =>
    translations[lang]?.[key as string] ??
    translations[defaultLang]?.[key as string] ??
    (key as string)
}

/**
 * Detects the user's language from `navigator.language`.
 * Falls back to `defaultLang` when detection fails or runs in SSR.
 *
 * @template T - Record of supported languages (e.g. `{ en: string, es: string }`).
 * @param supported - Object whose keys are the supported language codes.
 * @param defaultLang - Language key to fall back to.
 * @returns The detected or default language key.
 *
 * @example
 * ```ts
 * const lang = detectLanguage(languages, 'en')
 * ```
 */
export function detectLanguage<T extends Record<string, unknown>>(
  supported: T,
  defaultLang: keyof T,
): keyof T {
  if (typeof navigator === 'undefined') return defaultLang

  const lang = navigator.language?.slice(0, 2).toLowerCase()
  return (lang && lang in supported ? lang : defaultLang) as keyof T
}

/**
 * Retrieves a previously saved language from `localStorage`.
 * Returns `null` when storage is unavailable, for example during SSR or when
 * access is blocked by the browser.
 *
 * @template T - Record of supported languages.
 * @param supported - Object whose keys are the supported language codes.
 * @param key - Storage key (default `"lang"`).
 * @returns The saved language key, or `null` if none is stored.
 *
 * @example
 * ```ts
 * const lang = getSavedLanguage(languages) ?? 'en'
 * ```
 */
export function getSavedLanguage<T extends Record<string, unknown>>(
  supported: T,
  key = 'lang',
): keyof T | null {
  try {
    const saved = localStorage.getItem(key)
    if (saved && saved in supported) return saved as keyof T
  } catch {
    // Storage can be unavailable (SSR, privacy mode, blocked cookies).
  }
  return null
}

/**
 * Persists a language preference to `localStorage`.
 * Storage failures are silently ignored, so this is safe during SSR and when
 * the browser blocks storage access.
 *
 * @param lang - Language code to save.
 * @param key - Storage key (default `"lang"`).
 *
 * @example
 * ```ts
 * saveLanguage('es')
 * ```
 */
export function saveLanguage(lang: string, key = 'lang'): void {
  try {
    localStorage.setItem(key, lang)
  } catch {
    // Storage can be unavailable (SSR, privacy mode, blocked cookies).
  }
}

/**
 * Applies translations to DOM elements using `data-i18n` attributes.
 *
 * Elements with `data-i18n="key"` get their `innerHTML` replaced.
 * Elements with `data-i18n="key"` **and** `data-i18n-attr="attribute"`
 * get the translated value set as that attribute (e.g. `placeholder`).
 *
 * @template T - Translations map shape.
 * @param translations - The full translations map.
 * @param defaultLang - Fallback language key.
 * @param lang - Active language key.
 * @param scope - DOM subtree to search (default `document`).
 *
 * @example
 * ```html
 * <h1 data-i18n="app.title"></h1>
 * <input data-i18n="label.name" data-i18n-attr="placeholder">
 * ```
 * ```ts
 * applyTranslations(ui, 'en', 'es')
 * ```
 */
export function applyTranslations<T extends Record<string, Record<string, string>>>(
  translations: T,
  defaultLang: keyof T,
  lang: keyof T,
  scope: ParentNode = document,
): void {
  const t = useTranslation(translations, defaultLang, lang)
  const elements = scope.querySelectorAll<HTMLElement>('[data-i18n]')

  for (const el of elements) {
    const key = el.getAttribute('data-i18n')
    if (!key) continue

    const attr = el.getAttribute('data-i18n-attr')
    const text = t(key as Parameters<typeof t>[0])

    if (attr) {
      el.setAttribute(attr, text)
    } else {
      el.innerHTML = text
    }
  }
}
