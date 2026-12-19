import {
  INPUT_TYPE,
  KEYBOARD_EVENT_TYPE,
  MOUSE_EVENT_TYPE,
  REFERRER_POLICY,
  REL_TYPE,
  TARGET_TYPE,
} from './consts.js'

/** Mouse event names derived from `MOUSE_EVENT_TYPE`. */
export type MouseEvt = (typeof MOUSE_EVENT_TYPE)[keyof typeof MOUSE_EVENT_TYPE]
/** Keyboard event names derived from `KEYBOARD_EVENT_TYPE`. */
export type KeyboardEvt = (typeof KEYBOARD_EVENT_TYPE)[keyof typeof KEYBOARD_EVENT_TYPE]
/** Referrer policy values derived from `REFERRER_POLICY`. */
export type ReferrerPolicy = (typeof REFERRER_POLICY)[keyof typeof REFERRER_POLICY]
/** Input types derived from `INPUT_TYPE`. */
export type InputType = (typeof INPUT_TYPE)[keyof typeof INPUT_TYPE]
/** Anchor target values derived from `TARGET_TYPE`. */
export type Target = (typeof TARGET_TYPE)[keyof typeof TARGET_TYPE]
/** Anchor rel values derived from `REL_TYPE`. */
export type Rel = (typeof REL_TYPE)[keyof typeof REL_TYPE]

/** Event names supported by {@link IDOM.$addEL} and {@link IDOM.$removeEL}. */
export type Event = MouseEvt | KeyboardEvt
/** Autocomplete "on" values. */
export type ON = 'on' | 'sentences'
/** Autocomplete "off" values. */
export type OFF = 'off' | 'none'
/** Boolean or its string form. */
export type BooleanType = boolean | 'true' | 'false'
/** Autocomplete attribute value. */
export type Autocomplete = ON

declare global {
  type TagName = keyof HTMLElementTagNameMap
  type Attributes<T extends TagName> = Partial<HTMLElementTagNameMap[T]> & {
    [key: string]: unknown
  }
}

/** Public surface implemented by `Dom`. */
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
