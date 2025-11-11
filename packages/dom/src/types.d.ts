import type {
  INPUT_TYPE,
  KEYBOARD_EVENT_TYPE,
  LOCALE_TYPE,
  MOUSE_EVENT_TYPE,
  REFERRER_POLICY,
  REL_TYPE,
  TARGET_TYPE,
} from './consts.ts'

export type TagName = keyof HTMLElementTagNameMap
export type MouseEvt = (typeof MOUSE_EVENT_TYPE)[keyof typeof MOUSE_EVENT_TYPE]
export type KeyboardEvt = (typeof KEYBOARD_EVENT_TYPE)[keyof typeof KEYBOARD_EVENT_TYPE]
export type ReferrerPolicy = (typeof REFERRER_POLICY)[keyof typeof REFERRER_POLICY]
export type InputType = (typeof INPUT_TYPE)[keyof typeof INPUT_TYPE]
export type Target = (typeof TARGET_TYPE)[keyof typeof TARGET_TYPE]
export type Rel = (typeof REL_TYPE)[keyof typeof REL_TYPE]
export type Locale = (typeof LOCALE_TYPE)[keyof typeof LOCALE_TYPE]
export type TruthyFalsy = 'Truthy' | 'Falsy'
export type Args =
  | number
  | Function
  | symbol
  | string
  | boolean
  | undefined
  | null
  | Array<unknown>
  | object
  | bigint
  | Map<string, unknown>
  | Set<unknown>
  | Date

export type Event = MouseEvt | KeyboardEvt
export type ON = 'on' | 'sentences'
export type OFF = 'off' | 'none'
export type BooleanType = boolean | 'true' | 'false'
export type Autocomplete = ON

export interface Options {
  localeString?: Locale
  date?: Date
}

export type Attributes<T extends TagName> = Partial<HTMLElementTagNameMap[T]> & {
  [key: string]: unknown
}

declare global {
  interface NewDate extends Date {
    localeDate(optionsOrLocaleString?: Options | Locale, date?: Date): Date
    format(formatStr: string): string
  }

  interface NewString extends String {}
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
