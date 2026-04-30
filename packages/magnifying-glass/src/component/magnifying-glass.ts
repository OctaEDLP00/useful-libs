import type { ReturnMagnifyingGlass } from '../magnifying.d.js'
import { magnifyingGlass } from '../magnifying-glass.js'

class MagnifyingGlass extends HTMLElement {
  private magnifyingInstance: ReturnMagnifyingGlass | null = null
  private img: HTMLImageElement | null = null

  private rendered = false

  static get styles() {
    return /* css */ `
    :host {
      display: inline-block;
      position: relative;
      overflow: hidden;
      pointer-events: none;
    }
    img {
      display: block;
      width: 100%;
      height: auto;
    }
    `
  }

  static get observedAttributes(): Array<string> {
    return ['src', 'zoom', 'lens-size', 'lens-border', 'lens-shadow']
  }

  constructor() {
    super()
    this.attachShadow({ mode: 'open' })
  }

  connectedCallback() {
    if (!this.rendered) {
      this.render()
      this.rendered = true
    }
    this.initMagnifier()
  }

  attributeChangedCallback(_name: string, _oldValue: string, _newValue: string) {
    if (!this.isConnected) return
    this.initMagnifier()
  }

  disconnectedCallback() {
    this.magnifyingInstance?.destroy()
  }

  private initMagnifier() {
    this.img = this.shadowRoot!.querySelector('img') as HTMLImageElement

    if (this.img == null) return

    if (this.magnifyingInstance) {
      this.magnifyingInstance.destroy()
    }

    this.magnifyingInstance = magnifyingGlass(this.img, {
      zoom: parseFloat(this.getAttribute('zoom') || '2'),
      lensSize: parseInt(this.getAttribute('lens-size') || '150'),
      lensStyle: {
        border: this.getAttribute('lens-border') || '2px solid white',
        boxShadow: this.getAttribute('lens-shadow') || '0 0 10px rgba(0,0,0,0.3)',
      },
    })
  }

  private render() {
    this.shadowRoot!.innerHTML = `
    <style>${MagnifyingGlass.styles}</style>
    <img src="${this.getAttribute('src') || ''}" alt="Zoomable image">
    `
  }
}

customElements.define('magnifying-glass', MagnifyingGlass)
