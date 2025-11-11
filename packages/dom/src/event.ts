export type EventMap = {
  click: MouseEvent
  dblclick: MouseEvent
  mouseenter: MouseEvent
  mouseleave: MouseEvent
  mousemove: MouseEvent
  mousedown: MouseEvent
  mouseup: MouseEvent
  keydown: KeyboardEvent
  keyup: KeyboardEvent
  keypress: KeyboardEvent
  input: InputEvent
  change: Event
  submit: SubmitEvent
  focus: FocusEvent
  blur: FocusEvent
  scroll: Event
  resize: UIEvent
  wheel: WheelEvent
  contextmenu: MouseEvent
}

const on = <E extends Element, K extends keyof EventMap>(
  event: K,
  handler: (e: EventMap[K]) => void,
  el?: E | Document,
  options?: boolean | AddEventListenerOptions,
): void =>
  el
    ? el.addEventListener(event, handler as EventListener, options)
    : document.addEventListener(event, handler as EventListener, options)

const once = <E extends Element, K extends keyof EventMap>(
  event: K,
  handler: (e: EventMap[K]) => void,
  options?: boolean | AddEventListenerOptions,
  el?: E | Document,
): void =>
  el
    ? el.addEventListener(event, handler as EventListener, options)
    : document.addEventListener(event, handler as EventListener, options)

export { on, once }
export default { on, once }
