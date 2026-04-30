export type MouseEvt = (typeof MOUSE_EVENT_TYPE)[keyof typeof MOUSE_EVENT_TYPE]
export type KeyboardEvt = (typeof KEYBOARD_EVENT_TYPE)[keyof typeof KEYBOARD_EVENT_TYPE]
export type ReferrerPolicy = (typeof REFERRER_POLICY)[keyof typeof REFERRER_POLICY]
export type InputType = (typeof INPUT_TYPE)[keyof typeof INPUT_TYPE]
export type Target = (typeof TARGET_TYPE)[keyof typeof TARGET_TYPE]
export type Rel = (typeof REL_TYPE)[keyof typeof REL_TYPE]

export type Event = MouseEvt | KeyboardEvt
export type ON = 'on' | 'sentences'
export type OFF = 'off' | 'none'
export type BooleanType = boolean | 'true' | 'false'
export type Autocomplete = ON

declare global {
  const MOUSE_EVENT_TYPE: {
    readonly CLICK: 'click'
    readonly DBCLICK: 'dbclick'
    readonly MOUSEUP: 'mouseup'
    readonly MOUSEDOWN: 'mousedown'
  }

  const KEYBOARD_EVENT_TYPE: {
    readonly KEYUP: 'keyup'
    readonly KEYDOWN: 'keydown'
    readonly KEYPRESS: 'keypress'
  }

  const INPUT_TYPE: {
    readonly BUTTTON: 'button'
    readonly CHECKBOX: 'checkbox'
    readonly COLOR: 'color'
    readonly DATE: 'date'
    readonly DATETIME_LOCAL: 'datetime-local'
    readonly EMAIL: 'email'
    readonly FILE: 'file'
    readonly HIDDEN: 'hidden'
    readonly IMAGE: 'image'
    readonly MONTH: 'month'
    readonly NUMBER: 'number'
    readonly PASSWORD: 'password'
  }

  const REFERRER_POLICY: {
    readonly NO_REFERRER: 'no-referrer'
    readonly NO_REFERRER_WHEN_DOWNGRADE: 'no-referrer-when-downgrade'
    readonly ORIGIN_WHEN_CROSS_ORIGIN: 'origin-when-cross-origin'
    readonly ORIGIN: 'origin'
    readonly SAME_ORIGIN: 'same-origin'
    readonly STRICT_ORIGIN_WHEN_CROSS_ORIGIN: 'strict-origin-when-cross-origin'
    readonly STRICT_ORIGIN: 'strict-origin'
    readonly UNSAFE_URL: 'unsafe-url'
  }

  const TARGET_TYPE: {
    readonly _BLANK: '_blank'
    readonly _SELF: '_self'
    readonly _PARENT: '_parent'
    readonly _TOP: '_top'
  }

  const REL_TYPE: {
    NOOPENER: 'noopener'
    NOREFERRER: 'noreferrer'
    NOOPENERNOREFERRER: 'noopener noreferrer'
  }
  type TagName = keyof HTMLElementTagNameMap
  type Attributes<T extends TagName> = Partial<HTMLElementTagNameMap[T]> & {
    [key: string]: unknown
  }
}

export declare class IDOM {
  $query<T extends Element>(selector: string, context: Document | T): T | null
  $queryAll<T extends Element>(selector: string, context: Document | T): NodeListOf<T>
  $class(cls: string): HTMLCollectionOf<Element>
  $className(cls: string): HTMLCollectionOf<Element>
  $id(id: string): HTMLElement | null
  $byName(name: string): NodeListOf<Element>
  $byTagName(tagName: string): HTMLCollectionOf<Element>
  $create<T extends TagName>(tagName: T, attr: Attributes<T> | undefined): HTMLElementTagNameMap[T]
  $append(children: Array<Node> | Node, father: HTMLElement | undefined): void
  // $appendChild<T extends Node>(node: T): T
  $remove<T extends Element>(element: T): void
  $addEL<T extends Element>(
    element: T,
    typeEvent: Event,
    listener: () => EventListenerOrEventListenerObject,
    options?: boolean | AddEventListenerOptions,
  ): void
  $removeEL<T extends Element>(
    element: T,
    typeEvent: Event,
    listener: () => EventListenerOrEventListenerObject,
    options?: boolean | EventListenerOptions,
  ): void
}
