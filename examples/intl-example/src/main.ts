import './style.css'
import { codeToHtml } from 'shiki'
import {
  formatCurrency,
  formatDate,
  formatDuration,
  formatList,
  formatRelativeTime,
} from '@useful-libs/intl'

const themes = { light: 'github-light', dark: 'github-dark' } as const

const usageSnippet = `import { formatCurrency, formatDate, formatList } from '@useful-libs/intl'

formatCurrency({ value: 1234.56, currency: 'USD' })
formatDate({ value: new Date(), locales: 'es-ES' })
formatList({ list: ['Motorcycle', 'Bus', 'Car'], locales: 'de-DE' })`

const now = new Date()

const currency = [
  `USD: ${formatCurrency({ value: 1234.56, currency: 'USD' })}`,
  `EUR: ${formatCurrency({ value: 1234.56, locales: 'de-DE', currency: 'EUR' })}`,
  `JPY: ${formatCurrency({ value: 1234, locales: 'ja-JP', currency: 'JPY' })}`,
  `GBP: ${formatCurrency({ value: 1234.56, locales: 'en-GB', currency: 'GBP' })}`,
].join('\n')

const dates = [
  `en-US: ${formatDate({ value: now })}`,
  `es-ES: ${formatDate({ value: now, locales: 'es-ES' })}`,
  `de-DE: ${formatDate({ value: now, locales: 'de-DE' })}`,
  `ja-JP: ${formatDate({ value: now, locales: 'ja-JP' })}`,
].join('\n')

const duration = {
  hours: 1,
  minutes: 46,
  seconds: 40,
}

const durations = [
  `en-US: ${formatDuration({ duration, options: {} })}`,
  `es-ES: ${formatDuration({ duration, locales: 'es-ES' })}`,
  `de-DE: ${formatDuration({ duration, locales: 'de-DE' })}`,
  `ja-JP: ${formatDuration({ duration, locales: 'ja-JP' })}`,
].join('\n')

const lists = [
  `en-US: ${formatList({ list: ['Motorcycle', 'Bus', 'Car'] })}`,
  `es-ES: ${formatList({ list: ['Motorcycle', 'Bus', 'Car'], locales: 'es-ES' })}`,
  `de-DE: ${formatList({ list: ['Motorcycle', 'Bus', 'Car'], locales: 'de-DE' })}`,
  `ja-JP: ${formatList({ list: ['Motorcycle', 'Bus', 'Car'], locales: 'ja-JP' })}`,
].join('\n')

const relativeTimes = [
  `en-US: ${formatRelativeTime({ value: 2, unit: 'minutes' })}`,
  `es-ES: ${formatRelativeTime({ value: 2, unit: 'minutes', locales: 'es-ES' })}`,
  `de-DE: ${formatRelativeTime({ value: 2, unit: 'minutes', locales: 'de-DE' })}`,
  `ja-JP: ${formatRelativeTime({ value: 2, unit: 'minutes', locales: 'ja-JP' })}`,
].join('\n')

const [usageHtml, currencyHtml, dateHtml, durationHtml, listHtml, relativeTimeHtml] =
  await Promise.all([
    codeToHtml(usageSnippet, { lang: 'typescript', themes }),
    codeToHtml(currency, { lang: 'text', themes }),
    codeToHtml(dates, { lang: 'text', themes }),
    codeToHtml(durations, { lang: 'text', themes }),
    codeToHtml(lists, { lang: 'text', themes }),
    codeToHtml(relativeTimes, { lang: 'text', themes }),
  ])

document.querySelector<HTMLElement>('#snippet-usage')!.innerHTML = usageHtml
document.querySelector<HTMLElement>('#currency-output')!.innerHTML = currencyHtml
document.querySelector<HTMLElement>('#date-output')!.innerHTML = dateHtml
document.querySelector<HTMLElement>('#duration-output')!.innerHTML = durationHtml
document.querySelector<HTMLElement>('#list-output')!.innerHTML = listHtml
document.querySelector<HTMLElement>('#relative-time-output')!.innerHTML = relativeTimeHtml
document.querySelector<HTMLElement>('#stats')!.textContent =
  '5 formatters · 4 locales (en-US, es-ES, de-DE, ja-JP)'

console.log({ currency, dates, durations, lists, relativeTimes })
