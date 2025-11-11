import type { ReturnMagnifyingGlass } from '../magnifying.d.js'
import { magnifyingGlass } from '../magnifying-glass.js'

class MagnifyingGlass extends HTMLElement {
  private magnifyingInstance: ReturnMagnifyingGlass | null = null
  private img: HTMLImageElement | null = null

  static get styles() {
    return /* css */ `
    :host {
      display: inline-block;
      position: relative;
      overflow: hidden;
    }
    img {
      display: block;
      width: 100%;
      height: auto;
    }
    `
  }

  static get observedAttributes(): Array<string> {
    return ['src', 'zoom', 'lens-size']
  }

  constructor() {
    super()
    this.attachShadow({ mode: 'open' })
  }

  connectedCallback() {
    this.render()
    this.initMagnifier()
  }

  private render() {
    this.shadowRoot!.innerHTML = `
    <style>${MagnifyingGlass.styles}</style>
    <img src="${this.getAttribute('src') || ''}" alt="Zoomable image">
    `
  }

  private initMagnifier() {
    this.img = this.shadowRoot!.querySelector('img') as HTMLImageElement
    if (this.img == null) return
    if (this.magnifyingInstance != null) {
      this.magnifyingInstance = magnifyingGlass(this.img, {
        zoom: parseFloat(this.getAttribute('zoom') || '2'),
        lensSize: parseInt(this.getAttribute('lens-size') || '150'),
        lensStyle: {
          border: this.getAttribute('lens-border') || '2px solid white',
          boxShadow: this.getAttribute('lens-shadow') || '0 0 10px rgba(0,0,0,0.3)',
        },
      })
    }
  }

  attributeChangedCallback(name: string, _oldValue: string, newValue: string) {
    if (!this.img) return
    if (this.magnifyingInstance != null) {
      if (name === 'src') {
        this.img.src = newValue
      } else if (['zoom', 'lens-size', 'lens-border', 'lens-shadow'].includes(name)) {
        this.magnifyingInstance?.destroy()
        this.initMagnifier()
      }
    }
    return
  }

  disconnectedCallback() {
    this.magnifyingInstance?.destroy()
  }
}

customElements.define('magnifying-glass', MagnifyingGlass)
