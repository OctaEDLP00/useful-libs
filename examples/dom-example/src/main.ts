import './style.css'
import { codeToHtml } from 'shiki'
import { Dom, on, once } from '@useful-libs/dom'

const themes = { light: 'github-light', dark: 'github-dark' } as const

const usageSnippet = `import { Dom, on, once } from '@useful-libs/dom'

const dom = new Dom()
const p = dom.$query('.demo-text')
const btn = dom.$create('button', { textContent: 'Click me' })
dom.$append(btn, document.getElementById('container')!)
on('click', () => console.log('clicked'), btn)
once('click', () => console.log('only once'), btn)`

document.querySelector<HTMLElement>('#snippet-usage')!.innerHTML = await codeToHtml(usageSnippet, {
  lang: 'typescript',
  themes,
})

const dom = new Dom()
const out = document.querySelector<HTMLElement>('#dom-output')!
const stats = document.querySelector<HTMLElement>('#stats')!
const lines: Array<string> = []

async function renderOutput() {
  out.innerHTML = await codeToHtml(lines.join('\n'), { lang: 'text', themes })
  stats.textContent = `${lines.length} log line(s) · click the button to fire on + once handlers`
}

// query
const p = dom.$query<HTMLParagraphElement>('.demo-text')
lines.push(`$query('.demo-text') → ${p?.textContent}`)

// create + append
const btn = dom.$create('button', {
  textContent: 'Click me',
  className: 'demo-btn',
})
dom.$append(btn, document.getElementById('container')!)

// on (scoped to the button — without `el` it listens on `document`)
let clickCount = 0
on(
  'click',
  () => {
    clickCount++
    lines.push(`Clicked ${clickCount} time(s)`)
    void renderOutput()
  },
  btn,
)

// once
let onceCount = 0
once(
  'click',
  () => {
    onceCount++
    lines.push(`Once handler fired: ${onceCount}`)
    void renderOutput()
  },
  btn,
)

lines.push('Dom helpers ready.')
await renderOutput()
