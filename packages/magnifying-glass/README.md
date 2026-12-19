# @useful-libs/magnifying-glass

Image magnifier for the DOM — `<magnifying-glass>` web component.

## Install

```bash
npm install @useful-libs/magnifying-glass
pnpm add @useful-libs/magnifying-glass
```

## Usage

Importing the package entry registers the custom element as a side effect, then use it directly in HTML:

```html
<script type="module">
  import '@useful-libs/magnifying-glass'
</script>

<magnifying-glass src="/photo.jpg" zoom="2" lens-size="200"></magnifying-glass>
```

Programmatic use (same entry):

```ts
import { MagnifyingGlassElement } from '@useful-libs/magnifying-glass'

// Explicit registration (optional — the import already registers 'magnifying-glass')
MagnifyingGlassElement.define()

const el = document.createElement('magnifying-glass')
el.setAttribute('src', '/photo.jpg')
el.setAttribute('zoom', '2')
document.body.appendChild(el)
```

## API

| Export                   | Description                                                                                                                                                                    |
| ------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `MagnifyingGlassElement` | `HTMLElement` subclass registered as `<magnifying-glass>`. Static `define(tag = 'magnifying-glass', registry = customElements)`, static `observedAttributes`, static `styles`. |
| `MagnifyingOptions`      | `{ zoom?: number, lensSize?: number, lensStyle?: Partial<CSSStyleDeclaration> }`                                                                                               |
| `ReturnMagnifyingGlass`  | `{ destroy(): void, update(options: Partial<MagnifyingOptions>): void }` (internal instance handle)                                                                            |
| `CursorPos`              | `{ cursorX: number, cursorY: number }`                                                                                                                                         |

### Attributes

| Attribute     | Type     | Default                      | Description                                |
| ------------- | -------- | ---------------------------- | ------------------------------------------ |
| `src`         | `string` | `''`                         | Image source                               |
| `zoom`        | `number` | `2`                          | Zoom factor applied to the lens background |
| `lens-size`   | `number` | `150`                        | Lens diameter in pixels                    |
| `lens-border` | `string` | `'2px solid white'`          | Lens `border` style override               |
| `lens-shadow` | `string` | `'0 0 10px rgba(0,0,0,0.3)'` | Lens `box-shadow` style override           |
| `alt`         | `string` | `'Zoomable image'`           | Image alt text                             |

`src` / `alt` changes update the existing `<img>` and lens background in place; any other attribute change re-initializes the magnifier. Removing the element from the DOM destroys its listeners.

## License

MIT
