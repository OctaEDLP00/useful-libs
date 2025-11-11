import type { Attributes, Event, IDOM, TagName } from './types.d.js'

export class Dom implements IDOM {
  /**
   * Select element with document.querySelector
   * @param {string} selector string
   * @returns {Element | null}
   */
  $query<T extends Element>(selector: string, context: Document | T = document): T | null {
    return context.querySelector(selector)
  }

  /**
   * Select element with document.querySelectorAll
   * @template [T=Element]
   * @param {string} selector
   * @param {Document | T} context
   * @return {NodeListOf<T>}
   */
  $queryAll<T extends Element>(selector: string, context: Document | T = document): NodeListOf<T> {
    return context.querySelectorAll(selector)
  }

  /**
   * Select element with document.getElementByClassName
   * @param {string} cls
   * @returns {HTMLCollectionOf<Element>}
   */
  $class(cls: string): HTMLCollectionOf<Element> {
    return document.getElementsByClassName(cls)
  }

  /**
   * Select element with document.getElementByClassName
   * @param {string} cls
   * @returns {HTMLCollectionOf<Element>}
   */
  $className(cls: string): HTMLCollectionOf<Element> {
    return document.getElementsByClassName(cls)
  }

  /**
   * Select element with document.get ElementById
   * @param {string} id
   * @returns {HTMLElement | null}
   */
  $id(id: string): HTMLElement | null {
    return document.getElementById(id)
  }

  /**
   * Select element with document.getElementsByName()
   * @param {string} name
   * @returns {NodeListOf<Element>}
   */
  $byName(name: string): NodeListOf<Element> {
    return document.getElementsByName(name)
  }

  /**
   * Select element with document.getElementsByTagName()
   * @param {string} tagName string
   * @return {HTMLCollectionOf<Element>}
   */
  $byTagName(tagName: string): HTMLCollectionOf<Element> {
    return document.getElementsByTagName(tagName)
  }

  /**
   * Create element document.createElement()
   * @typedef {keyof HTMLElementTagNameMap} TagName
   * @template [T=TagName]
   * @param {T} tagName
   * @param {Attributes<T>} attr
   * @example
   * ```js
   *  // with ESModules
   *  import { $create } from 'useful-lib'
   *  // with require('')
   *  const { $create } = require('useful-lib')
   *
   *  // className = class element
   *  const el = create('element', {className: 'container', innerText: 'Text of the Element'})
   *  //render -> <element class='container'>Text of the Element</element>
   * ```
   */
  $create<T extends TagName>(
    tagName: T,
    attr: Attributes<T> | undefined,
  ): HTMLElementTagNameMap[T] {
    return Object.assign(document.createElement(tagName), attr)
  }

  /**
   * SUPER appendChild by docuemnt.appendChild()
   * @param {Array<Node> | Node} children
   * @param {HTMLElement | undefined} father document.body
   * @example
   * ```js
   *  import { $append } from 'useful-lib'
   *  // if appends multiple HTMLELements use a first argument is a array
   *  $append([childrenElements], fatherElement)
   *  // if not appends multiple HTMLElements
   *  $append(childrenElement, fatherElement)
   *  // if not add the second argument by default is body
   *  $append(childrenElement) // append in the document.body
   * ```
   */
  $append(children: Array<Node> | Node, father: HTMLElement | undefined = document.body) {
    return children instanceof Array
      ? children.map(ch => father.appendChild(ch))
      : father.appendChild(children)
  }

  /**
   * remove a element of the html
   * @template [T=Element]
   * @param {T} element
   */
  $remove<T extends Element>(element: T) {
    return element.remove()
  }

  /**
   *
   * add addEventLitener
   * @template [T=Element]
   * @param {T} element
   * @param {Event} typeEvent
   * @param listener is a function or an arrow function that handles the event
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
   *
   * remove removeEventLitener
   * @template [T=Element]
   * @param {T} element
   * @param {Event} typeEvent
   * @param listener is a function or an arrow function that handles the event
   */
  $removeEL<T extends Element>(
    element: T,
    typeEvent: Event,
    listener: () => EventListenerOrEventListenerObject,
    options?: boolean | EventListenerOptions,
  ) {
    return element.removeEventListener(typeEvent, listener, options)
  }

  /*
   * Add event listener to the document
   *
   * @template [K=keyof EventMap]
   * @param {K} event
   * @param {(e: EventMap[K]) => void} handler

  static on<K extends keyof EventMap>(event: K, handler: (e: EventMap[K]) => void): void {
    document.addEventListener(event, handler)
  }


   * Add event listener to the document
   *
   * @template [K=keyof EventMap]
   * @param {K} event
   * @param {(e: EventMap[K]) => void} handler

  static once<K extends keyof EventMap>(event: K, handler: (e: EventMap[K]) => void): void {
    document.addEventListener(event, handler, { once: true })
  }
  */
}
