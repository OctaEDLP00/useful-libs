import type { Event, IDOM } from './types.js'

/** Querying, creation, and manipulation helpers around native DOM APIs. */
export class Dom implements IDOM {
  /**
   * Finds the first element matching a CSS selector.
   *
   * @param selector - CSS selector string.
   * @param context - Root to query within. Defaults to `document`.
   * @returns The matched element, or `null`.
   * @example
   * ```ts
   * new Dom().$query('p')
   * ```
   */
  $query<T extends Element>(selector: string, context: Document | T = document): T | null {
    return context.querySelector(selector)
  }

  /**
   * Finds all elements matching a CSS selector.
   *
   * @param selector - CSS selector string.
   * @param context - Root to query within. Defaults to `document`.
   * @returns The matching elements.
   */
  $queryAll<T extends Element>(selector: string, context: Document | T = document): NodeListOf<T> {
    return context.querySelectorAll(selector)
  }

  /**
   * Gets elements by class name.
   *
   * @param cls - Class name to look up.
   * @returns The matching elements.
   */
  $class(cls: string): HTMLCollectionOf<Element> {
    return document.getElementsByClassName(cls)
  }

  /**
   * Alias of {@link Dom.$class}.
   *
   * @param cls - Class name to look up.
   * @returns The matching elements.
   */
  $className(cls: string): HTMLCollectionOf<Element> {
    return document.getElementsByClassName(cls)
  }

  /**
   * Gets an element by id.
   *
   * @param id - Element id.
   * @returns The element, or `null`.
   */
  $id(id: string): HTMLElement | null {
    return document.getElementById(id)
  }

  /**
   * Gets elements by `name` attribute.
   *
   * @param name - Value of the `name` attribute.
   * @returns The matching elements.
   */
  $byName(name: string): NodeListOf<Element> {
    return document.getElementsByName(name)
  }

  /**
   * Gets elements by tag name.
   *
   * @param tagName - Tag name (e.g. `'p'`).
   * @returns The matching elements.
   */
  $byTagName(tagName: string): HTMLCollectionOf<Element> {
    return document.getElementsByTagName(tagName)
  }

  /**
   * Creates an element and assigns the given properties onto it.
   *
   * @param tagName - Tag name to create.
   * @param attr - Properties to assign (e.g. `{ className: 'box' }`).
   * @returns The created element.
   * @example
   * ```ts
   * new Dom().$create('div', { className: 'box' })
   * ```
   */
  $create<T extends TagName>(
    tagName: T,
    attr: Attributes<T> | undefined,
  ): HTMLElementTagNameMap[T] {
    return Object.assign(document.createElement(tagName), attr)
  }

  /**
   * Appends a node or array of nodes to a parent element.
   *
   * @param children - Node or array of nodes to append.
   * @param father - Parent element. Defaults to `document.body`.
   * @returns The appended node(s).
   * @example
   * ```ts
   * new Dom().$append(document.createElement('span'))
   * ```
   */
  $append(children: Array<Node> | Node, father: HTMLElement | undefined = document.body) {
    return children instanceof Array ?
        children.map(ch => father.appendChild(ch))
      : father.appendChild(children)
  }

  /**
   * Removes an element from the document.
   *
   * @param element - Element to remove.
   */
  $remove<T extends Element>(element: T) {
    return element.remove()
  }

  /**
   * Adds an event listener to an element.
   *
   * @param element - Target element.
   * @param typeEvent - Event name (e.g. `'click'`).
   * @param listener - Listener callback passed to `addEventListener`.
   * @param options - Capture flag or listener options.
   */
  $addEL<T extends Element>(
    element: T,
    typeEvent: Event,
    listener: () => EventListenerOrEventListenerObject,
    options?: boolean | AddEventListenerOptions,
  ) {
    return element.addEventListener(typeEvent, listener, options)
  }

  /**
   * Removes an event listener from an element.
   *
   * @param element - Target element.
   * @param typeEvent - Event name (e.g. `'click'`).
   * @param listener - Listener callback passed to `removeEventListener`.
   * @param options - Capture flag or listener options.
   */
  $removeEL<T extends Element>(
    element: T,
    typeEvent: Event,
    listener: () => EventListenerOrEventListenerObject,
    options?: boolean | EventListenerOptions,
  ) {
    return element.removeEventListener(typeEvent, listener, options)
  }
}

/** Shared {@link Dom} singleton. */
export const instance = new Dom()
