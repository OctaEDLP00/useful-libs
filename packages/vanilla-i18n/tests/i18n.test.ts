import { describe, it, expect, beforeEach, vi } from 'vitest'
import {
  useTranslation,
  detectLanguage,
  getSavedLanguage,
  saveLanguage,
  applyTranslations,
} from '../index.js'

const ui = {
  en: {
    'app.title': 'My App',
    greeting: 'Hello',
    'label.name': 'Name',
  },
  es: {
    'app.title': 'Mi App',
    greeting: 'Hola',
    'label.name': 'Nombre',
  },
  fr: {
    'app.title': 'Mon App',
    greeting: 'Bonjour',
    'label.name': 'Nom',
  },
}

beforeEach(() => {
  vi.restoreAllMocks()
  localStorage.clear()
})

describe('useTranslation', () => {
  it('should return the correct translation for the given language', () => {
    const t = useTranslation(ui, 'en', 'es')
    expect(t('app.title')).toBe('Mi App')
    expect(t('greeting')).toBe('Hola')
  })

  it('should fallback to defaultLang when a key is missing in the active language', () => {
    const partialUi = {
      en: { 'app.title': 'Exists' },
      es: { 'app.title': undefined as unknown as string },
    }
    const t = useTranslation(partialUi, 'en', 'es')
    expect(t('app.title')).toBe('Exists')
  })

  it('should return the key itself when no language has a match', () => {
    const emptyUi = { en: {} as Record<string, string>, es: {} as Record<string, string> }
    const t = useTranslation(emptyUi, 'en', 'es')
    expect(t('nonexistent' as never)).toBe('nonexistent')
  })
})

describe('detectLanguage', () => {
  it('should detect language from navigator.language', () => {
    Object.defineProperty(navigator, 'language', { value: 'es-MX', configurable: true })
    expect(detectLanguage(ui, 'en')).toBe('es')
  })

  it('should fallback to defaultLang when navigator language is not supported', () => {
    Object.defineProperty(navigator, 'language', { value: 'de-DE', configurable: true })
    expect(detectLanguage(ui, 'en')).toBe('en')
  })
})

describe('saveLanguage / getSavedLanguage', () => {
  it('should save and retrieve a language preference', () => {
    saveLanguage('fr')
    expect(getSavedLanguage(ui)).toBe('fr')
  })

  it('should return null when no language is saved', () => {
    expect(getSavedLanguage(ui)).toBeNull()
  })

  it('should return null when saved language is not in supported list', () => {
    saveLanguage('de')
    expect(getSavedLanguage(ui)).toBeNull()
  })

  it('should use a custom storage key', () => {
    saveLanguage('es', 'pref_lang')
    expect(getSavedLanguage(ui, 'pref_lang')).toBe('es')
  })

  it('should handle localStorage being unavailable', () => {
    const orig = globalThis.localStorage
    // @ts-expect-error - simulating no localStorage
    delete globalThis.localStorage

    try {
      expect(() => saveLanguage('fr')).not.toThrow()
      expect(getSavedLanguage(ui)).toBeNull()
    } finally {
      globalThis.localStorage = orig
    }
  })
})

describe('applyTranslations', () => {
  it('should set innerHTML for elements with data-i18n', () => {
    document.body.innerHTML = '<h1 data-i18n="app.title"></h1>'

    applyTranslations(ui, 'en', 'es')

    expect(document.body.innerHTML).toContain('Mi App')
  })

  it('should set attributes for elements with data-i18n-attr', () => {
    document.body.innerHTML = '<input data-i18n="label.name" data-i18n-attr="placeholder">'

    applyTranslations(ui, 'en', 'es')

    const input = document.querySelector('input')
    expect(input?.getAttribute('placeholder')).toBe('Nombre')
  })

  it('should only update elements within the given scope', () => {
    document.body.innerHTML = `
      <div id="app"><h1 data-i18n="app.title"></h1></div>
      <footer><p data-i18n="app.title"></p></footer>
    `

    const scope = document.getElementById('app')!
    applyTranslations(ui, 'en', 'es', scope)

    expect(scope.querySelector('h1')?.innerHTML).toBe('Mi App')
    expect(document.querySelector('footer p')?.innerHTML).not.toBe('Mi App')
  })
})
