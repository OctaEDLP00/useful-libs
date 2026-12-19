# @useful-libs/vanilla-i18n

Lightweight internationalization (i18n) utilities for vanilla browser projects. Define your own translations and pass them to the provided utilities.

## Install

```bash
npm install @useful-libs/vanilla-i18n
pnpm add @useful-libs/vanilla-i18n
```

## Usage

Define your translations (e.g. `ui.ts`):

```ts
export const languages = {
  en: 'English',
  es: 'Español',
}

export const defaultLang = 'en'

export const ui = {
  en: {
    'app.title': 'Vanilla i18n Example',
    greeting: 'Hello!',
  },
  es: {
    'app.title': 'Ejemplo de i18n',
    greeting: '¡Hola!',
  },
}
```

Use the utilities:

```ts
import { useTranslation, detectLanguage } from '@useful-libs/vanilla-i18n'
import { ui, defaultLang } from './ui.ts'

const t = useTranslation(ui, defaultLang, 'es')
console.log(t('app.title')) // "Ejemplo de i18n"

// Auto-detect from navigator
const lang = detectLanguage(ui, defaultLang)
```

### DOM binding

```html
<h1 data-i18n="app.title"></h1>
<input data-i18n="label.name" data-i18n-attr="placeholder" />
```

```ts
import { applyTranslations } from '@useful-libs/vanilla-i18n'
import { ui, defaultLang } from './ui.ts'

applyTranslations(ui, defaultLang, 'en')
```

Elements with `data-i18n="key"` get their `innerHTML` replaced. Elements that
also carry `data-i18n-attr="attribute"` get the translation set as that
attribute (e.g. `placeholder`) instead.

### Persist language preference

```ts
import { getSavedLanguage, saveLanguage, detectLanguage } from '@useful-libs/vanilla-i18n'
import { ui, defaultLang } from './ui.ts'

const lang = getSavedLanguage(ui) ?? detectLanguage(ui, defaultLang)
saveLanguage('es')
```

## API

### `useTranslation(translations, defaultLang, lang)`

```ts
useTranslation<T extends Record<string, Record<string, string>>>(
  translations: T,
  defaultLang: keyof T,
  lang: keyof T,
): (key: AllKeys<T>) => string
```

Returns a `t(key)` lookup. Falls back to `defaultLang` when the key is missing
in `lang`, and returns the key itself when no language has it.

### `detectLanguage(supported, defaultLang)`

```ts
detectLanguage<T extends Record<string, unknown>>(
  supported: T,
  defaultLang: keyof T,
): keyof T
```

Detects from `navigator.language` (first two letters, lowercased). Returns
`defaultLang` when detection fails, runs in SSR (`navigator` undefined), or
the language is not in `supported`.

### `getSavedLanguage(supported, key?)`

```ts
getSavedLanguage<T extends Record<string, unknown>>(
  supported: T,
  key?: string,
): keyof T | null
```

Reads the saved language from `localStorage` (default key `"lang"`). Returns
`null` when nothing is stored, the value is not in `supported`, or storage is
unavailable.

### `saveLanguage(lang, key?)`

```ts
saveLanguage(lang: string, key?: string): void
```

Persists the language to `localStorage` (default key `"lang"`). Never throws —
storage failures are silently ignored.

### `applyTranslations(translations, defaultLang, lang, scope?)`

```ts
applyTranslations<T extends Record<string, Record<string, string>>>(
  translations: T,
  defaultLang: keyof T,
  lang: keyof T,
  scope?: ParentNode,
): void
```

Applies translations to every `[data-i18n]` element in `scope` (default
`document`). See DOM binding above.

### Types

| Type | Definition | Description |
| --- | --- | --- |
| `UI<K, T>` | `Record<K, Record<T, string>>` | Generic translation map type |
| `AllKeys<T>` | Union of all keys across every language in `T` | Key union for the `t()` function |

## License

MIT
