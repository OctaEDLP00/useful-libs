# Magnifying Glass

Un pequeño utilitario para aplicar un efecto de lupa (magnifying glass) sobre imágenes en el DOM. Incluye:
- La función programática `magnifyingGlass(img, options)` para usar en JavaScript/TypeScript.
- Un Web Component `<magnifying-glass>` para uso directo en HTML.

---

## Instalación

Instala desde tu gestor de paquetes favorito:

```bash
# npm
npm install @useful-libs/magnifying-glass

# pnpm
pnpm add @useful-libs/magnifying-glass

# yarn
yarn add @useful-libs/magnifying-glass
```

---

## Importación

```js
// ESM / TypeScript
import { magnifyingGlass } from '@useful-libs/magnifying-glass'
import '@useful-libs/magnifying-glass' // si usas el web component
```

---

## Uso (API programática)

La función principal es `magnifyingGlass($img, options)`.

```js
import { magnifyingGlass } from '@useful-libs/magnifying-glass'

// Selecciona una imagen del DOM
const img = document.querySelector('img#my-image')

const instance = magnifyingGlass(img, {
  zoom: 2,               // factor de zoom (por defecto 2)
  lensSize: 150,         // tamaño del lente en px (por defecto 150)
  lensStyle: {           // estilos css aplicados al lente
    border: '2px solid #fff',
    boxShadow: '0 0 10px rgba(0,0,0,0.3)'
  }
})

// Cuando ya no necesites la lupa
instance.destroy()
```

Tabla: Parámetros de `magnifyingGlass`


| Parámetro | Tipo | Opcional | Descripción |
|---|---:|:---:|---|
| `$img` | `HTMLImageElement` | no | Elemento `img` sobre el que se aplica la lupa |
| `options` | `MagnifyingOptions` | sí | Objeto con opciones (ver tabla abajo) |

MagnifyingOptions:
| Campo | Tipo | Por defecto | Descripción |
|---|---:|---:|---|
| `zoom` | `number` | `2` | Factor de ampliación |
| `lensSize` | `number` | `150` | Diámetro del lente en píxeles |
| `lensStyle` | `Partial<CSSStyleDeclaration>` | `{ border: '2px solid white', boxShadow: '0 0 10px rgba(0,0,0,0.3)' }` | Estilos aplicados al div del lente |


Tabla: Valor devuelto (ReturnMagnifyingGlass)

```useful-libs/packages/magnifying-glass/README.md#L75-94
| Método | Firma | Descripción |
|---|---:|---|
| `destroy` | `() => void` | Elimina eventos y elimina el lente del DOM |
| `update` | `(options: MagnifyingOptions) => void` | (Placeholder) actualización de opciones en tiempo de ejecución |
```

Notas:
- `magnifyingGlass` lanza un `Error` si se le pasa un elemento nulo o no válido.
- El método `update` está presente en la API retornada (actualmente como placeholder en la implementación); puedes extenderlo para cambiar opciones sin destruir la instancia.

---

## Uso (Web Component)

El paquete exporta el Web Component `magnifying-glass`. Para usarlo en HTML:

```html
<!-- Asegúrate de registrar el componente importando su módulo -->
<script type="module">
  import '@useful-libs/magnifying-glass/component/magnifying-glass'
</script>

<magnifying-glass
  src="path/to/image.jpg"
  zoom="2"
  lens-size="200"
  lens-border="3px solid #fff"
  lens-shadow="0 0 12px rgba(0,0,0,0.4)">
</magnifying-glass>
```

Atributos soportados por `<magnifying-glass>`:

| Atributo | Tipo | Por defecto | Descripción |
|---|---:|---:|---|
| `src` | `string` | `''` | URL de la imagen que se mostrará |
| `zoom` | `number` | `2` | Factor de ampliación (parseFloat) |
| `lens-size` | `number` | `150` | Tamaño del lente en px (parseInt) |
| `lens-border` | `string` | `'2px solid white'` | `border` CSS para el lente |
| `lens-shadow` | `string` | `'0 0 10px rgba(0,0,0,0.3)'` | `box-shadow` CSS para el lente |

Comportamiento:
- El componente monta internamente una imagen en su shadow DOM y crea la instancia de `magnifyingGlass`.
- Al desconectarse, destruye la instancia y limpia los listeners.
- Cambiar atributos actualiza la lupa (se re-inicializa).

---

## Ejemplos adicionales

Uso programático en TypeScript:

```ts
import { magnifyingGlass } from '@useful-libs/magnifying-glass'

const img = document.getElementById('hero') as HTMLImageElement
const instance = magnifyingGlass(img, {
  zoom: 3,
  lensSize: 250,
  lensStyle: {
    border: '4px solid #000',
    boxShadow: '0 0 20px rgba(0,0,0,0.5)'
  }
})

// destruir cuando la ruta/canvas cambie
window.addEventListener('beforeunload', () => instance.destroy())
```

---

## Desarrollo y pruebas

- Scripts definidos en package.json:
  1. `pnpm build` / `npm run build` — compila el paquete
  2. `pnpm test` / `npm test` — ejecuta tests (si los hay)

---

## Contribuir

1. Haz un fork del repositorio.
2. Crea una rama con tu feature/fix.
3. Abre un PR con una descripción clara y pruebas cuando sea necesario.

---

## Licencia

MIT

---

Si quieres, puedo:
- Añadir ejemplos visuales con código HTML + CSS listos para copiar/pegar.
- Generar tipos TypeScript más explícitos en el README (interfaz `MagnifyingOptions`, `ReturnMagnifyingGlass`) y ejemplos de uso avanzado.
