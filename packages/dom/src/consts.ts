/** Mouse event type constants. */
export const MOUSE_EVENT_TYPE = {
  CLICK: 'click',
  DBCLICK: 'dblclick',
  MOUSEUP: 'mouseup',
  MOUSEDOWN: 'mousedown',
} as const

/** Keyboard event type constants. */
export const KEYBOARD_EVENT_TYPE = {
  KEYUP: 'keyup',
  KEYDOWN: 'keydown',
  KEYPRESS: 'keypress',
} as const

/** Input element type constants. */
export const INPUT_TYPE = {
  BUTTON: 'button',
  CHECKBOX: 'checkbox',
  COLOR: 'color',
  DATE: 'date',
  DATETIME_LOCAL: 'datetime-local',
  EMAIL: 'email',
  FILE: 'file',
  HIDDEN: 'hidden',
  IMAGE: 'image',
  MONTH: 'month',
  NUMBER: 'number',
  PASSWORD: 'password',
} as const

/** ReferrerPolicy attribute constants. */
export const REFERRER_POLICY = {
  NO_REFERRER: 'no-referrer',
  NO_REFERRER_WHEN_DOWNGRADE: 'no-referrer-when-downgrade',
  ORIGIN_WHEN_CROSS_ORIGIN: 'origin-when-cross-origin',
  ORIGIN: 'origin',
  SAME_ORIGIN: 'same-origin',
  STRICT_ORIGIN_WHEN_CROSS_ORIGIN: 'strict-origin-when-cross-origin',
  STRICT_ORIGIN: 'strict-origin',
  UNSAFE_URL: 'unsafe-url',
} as const

/** Anchor target attribute constants. */
export const TARGET_TYPE = {
  _BLANK: '_blank',
  _SELF: '_self',
  _PARENT: '_parent',
  _TOP: '_top',
} as const

/** Anchor rel attribute constants. */
export const REL_TYPE = {
  NOOPENER: 'noopener',
  NOREFERRER: 'noreferrer',
  NOOPENERNOREFERRER: 'noopener noreferrer',
} as const
