import './style.css'
import '@useful-libs/magnifying-glass'
import { codeToHtml } from 'shiki'

const themes = { light: 'github-light', dark: 'github-dark' } as const

const usageSnippet = `<script type="module">
  import '@useful-libs/magnifying-glass'
</script>

<magnifying-glass src="/photo.jpg" zoom="2" lens-size="150" alt="Demo photo"></magnifying-glass>`

document.querySelector<HTMLElement>('#snippet-usage')!.innerHTML = await codeToHtml(usageSnippet, {
  lang: 'html',
  themes,
})
document.querySelector<HTMLElement>('#stats')!.textContent =
  'web component · attributes: src, zoom, lens-size, lens-border, lens-shadow, alt'

console.log('custom element registered:', customElements.get('magnifying-glass')?.name)
