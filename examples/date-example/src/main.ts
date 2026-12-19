import './style.css'
import { codeToHtml } from 'shiki'
import { NewDate } from '@useful-libs/date'

const now = new NewDate(new Date())

const formatted = [
  `format('YYYY-MM-DD') → ${now.format('YYYY-MM-DD')}`,
  `format('DD/MM/YYYY') → ${now.format('DD/MM/YYYY')}`,
  `format('HH:mm:ss') → ${now.format('HH:mm:ss')}`,
].join('\n')

const localized = [
  `localeDate('en-US') → ${now.localeDate('en-US')}`,
  `localeDate('es-ES') → ${now.localeDate('es-ES')}`,
  `localeDate('ja-JP') → ${now.localeDate('ja-JP')}`,
].join('\n')

const usageSnippet = `import { NewDate } from '@useful-libs/date'

const now = new NewDate(new Date())
now.format('YYYY-MM-DD')
now.localeDate('es-ES')
now.toDate() // native Date`

const themes = { light: 'github-light', dark: 'github-dark' } as const

const [usageHtml, formatHtml, localeHtml] = await Promise.all([
  codeToHtml(usageSnippet, { lang: 'typescript', themes }),
  codeToHtml(formatted, { lang: 'text', themes }),
  codeToHtml(localized, { lang: 'text', themes }),
])

document.querySelector<HTMLElement>('#snippet-usage')!.innerHTML = usageHtml
document.querySelector<HTMLElement>('#format-output')!.innerHTML = formatHtml
document.querySelector<HTMLElement>('#locale-output')!.innerHTML = localeHtml
document.querySelector<HTMLElement>('#stats')!.textContent =
  `today is ${now.format('YYYY-MM-DD')} · native ${now.toDate().toISOString().slice(0, 10)}`

console.log({ formatted, localized, native: now.toDate() })
