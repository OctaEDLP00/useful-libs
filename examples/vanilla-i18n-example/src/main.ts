import './style.css'
import { codeToHtml } from 'shiki'
import {
  applyTranslations,
  detectLanguage,
  getSavedLanguage,
  saveLanguage,
} from '@useful-libs/vanilla-i18n'
import { ui, defaultLang } from './ui.ts'

const themes = { light: 'github-light', dark: 'github-dark' } as const

const usageSnippet = `import { applyTranslations, detectLanguage } from '@useful-libs/vanilla-i18n'

const ui = { en: { greeting: 'Hello!' }, es: { greeting: '¡Hola!' } }
applyTranslations(ui, 'en', detectLanguage(ui, 'en'))

<!-- bind DOM, then switch -->
<h1 data-i18n="app.title"></h1>
<input data-i18n="label.name" data-i18n-attr="placeholder" />`

document.querySelector<HTMLElement>('#snippet-usage')!.innerHTML = await codeToHtml(usageSnippet, {
  lang: 'typescript',
  themes,
})

function switchLanguage(lang: keyof typeof ui) {
  saveLanguage(lang as string)
  applyTranslations(ui, defaultLang, lang)
  document.querySelector<HTMLElement>('#stats')!.textContent =
    `current language: ${lang} · saved to localStorage`
}

// Detect initial language
const initial = getSavedLanguage(ui) ?? detectLanguage(ui, defaultLang)
switchLanguage(initial as keyof typeof ui)

// Language switcher buttons
document.querySelectorAll('.lang-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    const lang = btn.getAttribute('data-lang')
    if (lang) switchLanguage(lang as keyof typeof ui)
  })
})

console.log('initial language:', initial)
