# @useful-libs/dom

Lightweight DOM helper utilities for the browser. Provides a small `Dom` class with frequently used helpers for querying, creating and manipulating DOM nodes with TypeScript typings.

## Installation

Install from npm/yarn/pnpm (replace with your package manager):

```bash
# npm
npm install @useful-libs/dom
# pnpm
pnpm add @useful-libs/dom
# yarn
yarn add @useful-libs/dom
```

If you're using a local mono-repo, you can import directly from the package path.

## Usage

Import the `Dom` class and instantiate it. All helpers are instance methods.

```js
import { Dom } from '@useful-libs/dom'

const { $query, $append, $create, $addEL } = new Dom()

// Query
const firstParagraph = $query('p')

// Create element
const el = $create('div', { className: 'card', innerText: 'Hello' })
$append(el) // appends to document.body by default

// Event helpers
$addEL(el, 'click', () => console.log('clicked'))
```

or import the instance and use directly the method

```js
import { instance } from '@useful-libs/dom'
const { $query, $append, $create, $addEL } = instance

// Query
const firstParagraph = $query('p')

// Create element
const el = $create('div', { className: 'card', innerText: 'Hello' })
$append(el) // appends to document.body by default

// Event helpers
$addEL(el, 'click', () => console.log('clicked'))
```

You can also use the methods directly from a `Dom` instance to keep your code consistent and typed.

## Why use this package?

- Small and focused helper set for DOM operations.
- Written in TypeScript with simple, explicit typings.
- Useful for utilities, quick scripts, or small projects that avoid heavier libraries.

## API

Instantiate:

```js
import { Dom } from '@useful-libs/dom'
const dom = new Dom()
```

or:

```js
import { instance as DOMInstance } from '@useful-libs/dom'
```

The following methods are available on `Dom` instances.

- Parameters and return types are given in the tables below. When the method mentions `T` it refers to an HTML element type from `HTMLElementTagNameMap` (TypeScript generic).

### Query & Selection

| Method                          | Parameters                                          | Returns                     | Description                                                                                     |
| ------------------------------- | --------------------------------------------------- | --------------------------- | ----------------------------------------------------------------------------------------------- |
| `$query(selector, context?)`    | `selector: string`, `context?: Document \| Element` | `Element \| null`           | `querySelector` wrapper — returns the first matching element in `context` (default `document`). |
| `$queryAll(selector, context?)` | `selector: string`, `context?: Document \| Element` | `NodeListOf<T>`             | `querySelectorAll` wrapper — returns all matching elements.                                     |
| `$class(cls)`                   | `cls: string`                                       | `HTMLCollectionOf<Element>` | Shortcut for `document.getElementsByClassName`.                                                 |
| `$className(cls)`               | `cls: string`                                       | `HTMLCollectionOf<Element>` | Alias for `$class`.                                                                             |
| `$id(id)`                       | `id: string`                                        | `HTMLElement \| null`       | Shortcut for `document.getElementById`.                                                         |
| `$byName(name)`                 | `name: string`                                      | `NodeListOf<Element>`       | Shortcut for `document.getElementsByName`.                                                      |
| `$byTagName(tagName)`           | `tagName: string`                                   | `HTMLCollectionOf<Element>` | Shortcut for `document.getElementsByTagName`.                                                   |

### Creation & Manipulation

| Method                       | Parameters                                                                                                     | Returns                          | Description                                                                                                                                  |
| ---------------------------- | -------------------------------------------------------------------------------------------------------------- | -------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------- |
| `$create(tagName, attr)`    | `tagName: keyof HTMLElementTagNameMap`, `attr: Partial<HTMLElementTagNameMap[TagName]> & Record<string, unknown> \| undefined` | `HTMLElementTagNameMap[TagName]` | Create an element and assign `attr` properties via `Object.assign`. Useful props: `className`, `id`, `innerText`, `innerHTML`, `style`, etc. |
| `$append(children, father?)` | `children: Node \| Node[]`, `father?: HTMLElement`                                                             | `Node \| Node[]`                 | Append one or multiple nodes to `father` (defaults to `document.body`). Returns appended nodes or array of appended nodes.                   |
| `$remove(element)`           | `element: Element`                                                                                             | `void`                           | Removes the element from the DOM.                                                                                                            |

### Events

| Method                                              | Parameters                                                                                                                                   | Returns | Description                                                                                                                                                         |
| --------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------- | ------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `$addEL(element, typeEvent, listener, options?)`    | `element: Element`, `typeEvent: Event`, `listener: () => EventListenerOrEventListenerObject`, `options?: boolean \| AddEventListenerOptions` | `void`  | Adds an event listener to `element`. Note: `typeEvent` is typed using a local `Event` type in the package — pass event name strings like `'click'`, `'input'`, etc. |
| `$removeEL(element, typeEvent, listener, options?)` | `element: Element`, `typeEvent: Event`, `listener: () => EventListenerOrEventListenerObject`, `options?: boolean \| EventListenerOptions`    | `void`  | Removes an event listener previously attached.                                                                                                                      |

Notes:

- The package typings (in `src/types.d.ts`) provide more specific types for `Event` and other utility types.
- The `listener` parameter accepts a function compatible with `addEventListener` callback types.

### Singleton instance

A shared `Dom` instance is exported for convenience:

```js
import { instance } from '@useful-libs/dom'

instance.$query('p')
```

| Export | Signature | Description |
| ------ | --------- | ----------- |
| `instance` | `Dom` | Shared singleton instance of `Dom`. |

### Event helpers (`on` / `once`)

Standalone helpers that attach listeners to an element (or `document` when no element is given):

```js
import { on, once } from '@useful-libs/dom'

const btn = document.getElementById('btn')!

on('click', (e) => console.log('clicked'), btn)
once('click', (e) => console.log('fires only once'), btn)

// Without an element, listens on `document`
on('keydown', (e) => console.log(e.key))
```

| Function | Signature | Description |
| -------- | --------- | ----------- |
| `on` | `on(event: keyof EventMap, handler: (e: EventMap[K]) => void, el?: Element \| Document, options?: boolean \| AddEventListenerOptions): void` | Attaches an event listener to `el` (defaults to `document`). |
| `once` | `once(event: keyof EventMap, handler: (e: EventMap[K]) => void, el?: Element \| Document, options?: boolean \| AddEventListenerOptions): void` | Attaches a one-time event listener (`{ once: true }`) to `el` (defaults to `document`). |

`EventMap` maps event names to their event objects (`click`/`dblclick`/`mouseenter`/`mouseleave`/`mousemove`/`mousedown`/`mouseup`/`contextmenu` → `MouseEvent`; `keydown`/`keyup`/`keypress` → `KeyboardEvent`; `input` → `InputEvent`; `submit` → `SubmitEvent`; `focus`/`blur` → `FocusEvent`; `wheel` → `WheelEvent`; `resize` → `UIEvent`; `change`/`scroll` → `Event`).

### Constants

| Export | Values | Description |
| ------ | ------ | ----------- |
| `MOUSE_EVENT_TYPE` | `CLICK: 'click'`, `DBCLICK: 'dblclick'`, `MOUSEUP: 'mouseup'`, `MOUSEDOWN: 'mousedown'` | Mouse event name constants. |
| `KEYBOARD_EVENT_TYPE` | `KEYUP: 'keyup'`, `KEYDOWN: 'keydown'`, `KEYPRESS: 'keypress'` | Keyboard event name constants. |
| `INPUT_TYPE` | `BUTTON`, `CHECKBOX`, `COLOR`, `DATE`, `DATETIME_LOCAL`, `EMAIL`, `FILE`, `HIDDEN`, `IMAGE`, `MONTH`, `NUMBER`, `PASSWORD` | Input `type` attribute constants. |
| `REFERRER_POLICY` | `NO_REFERRER`, `NO_REFERRER_WHEN_DOWNGRADE`, `ORIGIN_WHEN_CROSS_ORIGIN`, `ORIGIN`, `SAME_ORIGIN`, `STRICT_ORIGIN_WHEN_CROSS_ORIGIN`, `STRICT_ORIGIN`, `UNSAFE_URL` | Referrer policy constants. |
| `TARGET_TYPE` | `_BLANK: '_blank'`, `_SELF: '_self'`, `_PARENT: '_parent'`, `_TOP: '_top'` | Anchor `target` constants. |
| `REL_TYPE` | `NOOPENER: 'noopener'`, `NOREFERRER: 'noreferrer'`, `NOOPENERNOREFERRER: 'noopener noreferrer'` | Anchor `rel` constants. |

```js
import { MOUSE_EVENT_TYPE, KEYBOARD_EVENT_TYPE } from '@useful-libs/dom'

dom.$addEL(btn, MOUSE_EVENT_TYPE.CLICK, () => console.log('clicked'))
```

### Types

Type declarations are included with the package. The most relevant public types:

| Type | Definition | Description |
| ---- | ---------- | ----------- |
| `Event` | `MouseEvt \| KeyboardEvt` | Event names accepted by `$addEL` / `$removeEL` (`'click'`, `'dblclick'`, `'mouseup'`, `'mousedown'`, `'keyup'`, `'keydown'`, `'keypress'`). |
| `EventMap` | mapped event-name → event-object type | Event map used by `on` / `once`. |
| `MouseEvt` / `KeyboardEvt` | unions of the `MOUSE_EVENT_TYPE` / `KEYBOARD_EVENT_TYPE` values | Granular event-name types. |
| `InputType` / `Target` / `Rel` / `ReferrerPolicy` | unions of the matching constant values | Attribute value types. |
| `TagName` / `Attributes<T>` | `keyof HTMLElementTagNameMap` / `Partial<HTMLElementTagNameMap[T]> & { [key: string]: unknown }` | Types used by `$create`. |
| `DOM` namespace | `DOM.HTMLAttributes`, `DOM.CSSProperties`, etc. | Attribute/CSS helper types for HTML/SVG elements. |

## Examples

Create and append a card element and wire up a click:

```js
import { Dom } from '@useful-libs/dom'

const dom = new Dom()

const card = dom.$create('div', {
  className: 'card',
  innerText: 'Click me',
})

dom.$addEL(card, 'click', () => alert('Card clicked'))
dom.$append(card) // in the document.body
```

Create multiple children and append them at once:

```ts
const dom = new Dom()
const items = Array.from({ length: 3 }).map((_, i) =>
  dom.$create('div', { innerText: `Item ${i + 1}`, className: `item item-${i + 1}` }),
)
dom.$append(items, document.getElementById('container')!)
```

## TypeScript

The package includes `.d.ts` exports for TypeScript. Example signatures are available in `src/types.d.ts` shipped with the package.

## Caveats & Recommendations

- Methods like `$create` use `Object.assign` to set attributes — passing unknown keys will set them on the element object, not as HTML attributes. For HTML attributes you may prefer to call `setAttribute`.
- `$append` defaults to `document.body`. Pass a specific parent node to control placement.
- Event helper type for `typeEvent` is generic in the types file; you can still pass strings like `'click'`, `'input'`, etc.

## Contributing

If you want to add features or improve types:

- Fork the repository
- Create a feature branch
- Run tests and add coverage for new features
- Open a PR with a clear description and examples

## License

MIT
