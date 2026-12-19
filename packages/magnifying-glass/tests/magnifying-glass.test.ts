import { describe, it, expect } from 'vitest'
import { MagnifyingGlassElement } from '../index.js'

describe('magnifying-glass web component', () => {
  it('defines the custom element from the component subpath', () => {
    expect(customElements.get('magnifying-glass')).toBe(MagnifyingGlassElement)
  })

  it('is usable directly in HTML markup', () => {
    document.body.innerHTML = '<magnifying-glass src="test.jpg" zoom="3"></magnifying-glass>'
    const el = document.querySelector('magnifying-glass')
    expect(el).toBeInstanceOf(MagnifyingGlassElement)
    expect(el!.getAttribute('src')).toBe('test.jpg')
  })

  it('registers the element when the package subpath is imported', async () => {
    await import('../index.js')
    expect(customElements.get('magnifying-glass')).toBeDefined()
  })
})
