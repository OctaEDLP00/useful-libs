export const MOUSE_EVENT_TYPE = {
  CLICK: 'click',
  DBCLICK: 'dbclick',
  MOUSEUP: 'mouseup',
  MOUSEDOWN: 'mousedown',
} as const

export const KEYBOARD_EVENT_TYPE = {
  KEYUP: 'keyup',
  KEYDOWN: 'keydown',
  KEYPRESS: 'keypress',
} as const

export const INPUT_TYPE = {
  BUTTTON: 'button',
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

export const TARGET_TYPE = {
  _BLANK: '_blank',
  _SELF: '_self',
  _PARENT: '_parent',
  _TOP: '_top',
} as const

export const REL_TYPE = {
  NOOPENER: 'noopener',
  NOREFERRER: 'noreferrer',
  NOOPENERNOREFERRER: 'noopener noreferrer',
} as const
