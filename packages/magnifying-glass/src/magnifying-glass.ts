import type { ReturnMagnifyingGlass, MagnifyingOptions } from './magnifying.js'

/**
 * Custom HTML element (`<magnifying-glass>`) that shows a zoom lens over an image.
 * Use `src`, `zoom`, `lens-size`, `lens-border`, `lens-shadow`, and `alt` attributes.
 * @example
 * ```html
 * <magnifying-glass src="/photo.jpg" zoom="2"></magnifying-glass>
 * ```
 */
export class MagnifyingGlassElement extends HTMLElement {
  private magnifyingInstance: ReturnMagnifyingGlass | null = null
  private img: HTMLImageElement | null = null
  private wrapper: HTMLDivElement | null = null
  private lens: HTMLDivElement | null = null

  /** Creates the element with an open shadow root. */
  constructor() {
    super()
    this.attachShadow({ mode: 'open' })
  }

  /**
   * Defines the custom element on the given registry (no-op when already defined).
   * @param tag - Element tag name. Defaults to `'magnifying-glass'`.
   * @param registry - Custom element registry. Defaults to `customElements`.
   * @returns The element class.
   */
  static define(tag = 'magnifying-glass', registry = customElements) {
    if (!registry.get(tag)) {
      registry.define(tag, this)
    }
    return this
  }

  /**
   * Observed HTML attributes: `src`, `zoom`, `lens-size`, `lens-border`, `lens-shadow`, `alt`.
   * @returns Attribute names that trigger {@link MagnifyingGlassElement.attributeChangedCallback}.
   */
  static get observedAttributes(): Array<string> {
    return ['src', 'zoom', 'lens-size', 'lens-border', 'lens-shadow', 'lens-format', 'alt']
  }

  /**
   * Computes cursor coordinates relative to the image.
   * @param e - Mouse or touch event.
   * @returns Cursor `{ cursorX, cursorY }` position in px.
   */
  private getCursorPos(e: MouseEvent | TouchEvent): { cursorX: number; cursorY: number } {
    if (!this.img) return { cursorX: 0, cursorY: 0 }
    const { left, top } = this.img.getBoundingClientRect()
    const win = this.ownerDocument.defaultView ?? window
    const { scrollX, scrollY } = win

    if (e instanceof MouseEvent) {
      return {
        cursorX: e.pageX - left - scrollX,
        cursorY: e.pageY - top - scrollY,
      }
    }

    if (e instanceof TouchEvent && e.touches.length > 0) {
      return {
        cursorX: e.touches[0].pageX - left - scrollX,
        cursorY: e.touches[0].pageY - top - scrollY,
      }
    }

    return { cursorY: 0, cursorX: 0 }
  }

  /**
   * Creates the lens element and binds mouse/touch handlers.
   * @param options - {@link MagnifyingOptions} (`zoom` default `2`, `lensSize` default `150`, `lensStyle` overrides).
   * @returns Handle with `destroy`/`update` for cleanup.
   */
  private magnifyingGlass(options: MagnifyingOptions): ReturnMagnifyingGlass {
    if (!this.img || !this.wrapper) throw new Error('Image element not found')

    const zoom = options.zoom ?? 2
    const lensSize = options.lensSize ?? 150
    const lensFormat = options.lensFormat ?? 'cirlce'

    // Create Lens inside wrapper using ownerDocument
    const $lens = this.ownerDocument.createElement('div')
    $lens.className = 'magnifying-lens'
    if (lensFormat === 'circle') {
      Object.assign($lens.style, {
        position: 'absolute',
        width: `${lensSize}px`,
        height: `${lensSize}px`,
        borderRadius: '50%',
        border: '2px solid white',
        boxShadow: '0 0 10px rgba(0,0,0,0.3)',
        pointerEvents: 'none',
        overflow: 'hidden',
        display: 'none',
        backgroundRepeat: 'no-repeat',
        ...options.lensStyle,
      })
    } else {
      Object.assign($lens.style, {
        position: 'absolute',
        width: `${lensSize}px`,
        height: `${lensSize}px`,
        border: '2px solid white',
        boxShadow: '0 0 10px rgba(0,0,0,0.3)',
        pointerEvents: 'none',
        overflow: 'hidden',
        display: 'none',
        backgroundRepeat: 'no-repeat',
        ...options.lensStyle,
      })
    }

    this.wrapper.appendChild($lens)
    this.lens = $lens

    // Event handlers
    const showLens = () => ($lens.style.display = 'block')
    const hideLens = () => ($lens.style.display = 'none')
    const moveLens = (e: MouseEvent | TouchEvent) => {
      e.preventDefault()
      const { cursorX, cursorY } = this.getCursorPos(e)

      if (!this.img) return
      const { width: imgW, height: imgH } = this.img
      const halfSize = lensSize / 2

      // Position lens
      const lensX = Math.min(Math.max(cursorX - halfSize, 0), imgW - lensSize)
      const lensY = Math.min(Math.max(cursorY - halfSize, 0), imgH - lensSize)

      $lens.style.left = `${lensX}px`
      $lens.style.top = `${lensY}px`

      // Calculate zoom
      const bgPosX = (cursorX / imgW) * 100
      const bgPosY = (cursorY / imgH) * 100

      $lens.style.backgroundImage = `url("${this.img!.src}")`
      $lens.style.backgroundSize = `${imgW * zoom}px ${imgH * zoom}px`
      $lens.style.backgroundPosition = `${bgPosX}% ${bgPosY}%`
    }

    // Events
    this.img.addEventListener('mouseenter', showLens)
    this.img.addEventListener('mouseleave', hideLens)
    this.img.addEventListener('mousemove', moveLens)
    this.img.addEventListener('touchstart', showLens)
    this.img.addEventListener('touchend', hideLens)
    this.img.addEventListener('touchmove', moveLens)

    // Cleaning
    return {
      destroy: () => {
        if (!this.img) {
          $lens.remove()
          if (this.lens === $lens) this.lens = null
          return
        }
        this.img.removeEventListener('mouseenter', showLens)
        this.img.removeEventListener('mouseleave', hideLens)
        this.img.removeEventListener('mousemove', moveLens)
        this.img.removeEventListener('touchstart', showLens)
        this.img.removeEventListener('touchend', hideLens)
        this.img.removeEventListener('touchmove', moveLens)
        $lens.remove()
        if (this.lens === $lens) this.lens = null
      },
      update: () => {},
    }
  }

  /** Reads shadow DOM image/wrapper and (re)creates the magnifier from current attributes. */
  private initMagnifier() {
    this.wrapper = this.shadowRoot!.querySelector('.wrapper') as HTMLDivElement | null
    this.img = this.shadowRoot!.querySelector('img') as HTMLImageElement | null
    if (this.img == null || this.wrapper == null) return
    if (this.magnifyingInstance) {
      this.magnifyingInstance.destroy()
      this.magnifyingInstance = null
      this.lens = null
    }

    this.magnifyingInstance = this.magnifyingGlass({
      zoom: parseFloat(this.getAttribute('zoom') || '2'),
      lensSize: parseInt(this.getAttribute('lens-size') || '150'),
      lensFormat: (this.getAttribute('lens-format') as MagnifyingOptions['lensFormat']) || 'circle',
      lensStyle: {
        border: this.getAttribute('lens-border') || '2px solid white',
        boxShadow: this.getAttribute('lens-shadow') || '0 0 10px rgba(0,0,0,0.3)',
      },
    })
  }

  /**
   * Syncs `src`/`alt` onto the existing image and lens without rebuilding the shadow tree.
   */
  private syncSrc() {
    const newSrc = this.getAttribute('src') ?? ''
    const newAlt = this.getAttribute('alt') ?? 'Zoomable image'
    if (this.img) {
      // Mutate existing img element; avoid re-parsing shadow DOM
      if (this.img.getAttribute('src') !== newSrc) {
        this.img.setAttribute('src', newSrc)
      } else if (this.img.src !== newSrc) {
        // fallback for absolute vs relative resolution
        this.img.src = newSrc
      }
      this.img.alt = newAlt
    }
    const lensEl =
      this.lens ?? (this.shadowRoot?.querySelector('.magnifying-lens') as HTMLDivElement | null)
    if (lensEl) {
      // Keep lens background in sync for next show/move
      lensEl.style.backgroundImage = `url("${newSrc}")`
      if (!this.lens) this.lens = lensEl
    }
  }

  /** Called when the element is added to the DOM; renders and starts the magnifier. */
  connectedCallback() {
    if (!this.shadowRoot!.querySelector('.wrapper')) {
      this.render()
    }
    this.initMagnifier()
  }

  /** Called when the element is removed; destroys the magnifier and clears the lens. */
  disconnectedCallback() {
    if (this.magnifyingInstance) {
      this.magnifyingInstance.destroy()
      this.magnifyingInstance = null
    }
    this.lens = null
  }

  /**
   * Reacts to observed attribute changes; syncs `src`/`alt` in place, re-inits for lens options.
   * @param name - Changed attribute name.
   * @param _oldValue - Previous value.
   * @param _newValue - New value.
   */
  attributeChangedCallback(name: string, oldValue: string | null, newValue: string | null) {
    if (!this.isConnected) return
    if (oldValue === newValue) return
    if (name === 'src' || name === 'alt') {
      this.syncSrc()
      return
    }
    this.initMagnifier()
  }

  /** Shadow DOM styles for the magnifying glass component. */
  static get styles() {
    return /* css */ `
    :host {
      display: inline-block;
    }
    .wrapper {
      position: relative;
      overflow: hidden;
      display: block;
    }
    img {
      display: block;
      width: 100%;
      pointer-events: auto;
    }
    `
  }

  /** Renders the shadow DOM content via DOM APIs (XSS-safe, no innerHTML interpolation). */
  private render() {
    const shadow = this.shadowRoot!
    shadow.innerHTML = ''
    const style = this.ownerDocument.createElement('style')
    style.textContent = MagnifyingGlassElement.styles
    shadow.appendChild(style)

    const wrapper = this.ownerDocument.createElement('div')
    wrapper.className = 'wrapper'

    const img = this.ownerDocument.createElement('img')
    img.src = this.getAttribute('src') ?? ''
    img.alt = this.getAttribute('alt') ?? 'Zoomable image'

    wrapper.appendChild(img)
    shadow.appendChild(wrapper)

    this.wrapper = wrapper
    this.img = img
  }
}

const root = (typeof globalThis !== 'undefined' ? globalThis : window) as typeof window

try {
  root.MagnifyingGlassElement = MagnifyingGlassElement.define()
} catch (e: unknown) {
  if (
    !(root.DOMException && e instanceof DOMException && e.name === 'NotsdownportedError') &&
    !(e instanceof ReferenceError)
  ) {
    throw e
  }
}
