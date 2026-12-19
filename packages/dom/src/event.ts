/** Maps event names to their corresponding Event types. */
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

/** Attaches an event listener to an element or document.
 *
 * @param event - Event name (e.g. `'click'`).
 * @param handler - Handler receiving the typed event.
 * @param el - Target element or document. Defaults to `document`.
 * @param options - Capture flag or listener options.
 */
const on = <E extends Element, K extends keyof EventMap>(
  event: K,
  handler: (e: EventMap[K]) => void,
  el?: E | Document,
  options?: boolean | AddEventListenerOptions,
): void =>
  el ?
    el.addEventListener(event, handler as EventListener, options)
  : document.addEventListener(event, handler as EventListener, options)

/** Attaches a one-time event listener to an element or document.
 *
 * @param event - Event name (e.g. `'click'`).
 * @param handler - Handler receiving the typed event.
 * @param el - Target element or document. Defaults to `document`.
 * @param options - Capture flag or listener options (merged with `{ once: true }`).
 */
const once = <E extends Element, K extends keyof EventMap>(
  event: K,
  handler: (e: EventMap[K]) => void,
  el?: E | Document,
  options?: boolean | AddEventListenerOptions,
): void => {
  const opts: AddEventListenerOptions =
    typeof options === 'object' && options !== null ? { ...options, once: true } : { once: true }
  const target = el ?? document
  target.addEventListener(event, handler as EventListener, opts)
}

export { on, once }
