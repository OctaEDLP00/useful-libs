import type { CursorPos } from './magnifying'

const $ = <T extends Element = HTMLElement>(selector: string) =>
  document.querySelector<T>(selector)

/**
 *
 * @param {string} imgId
 * @param {string} resultId
 * @returns {void}
 */
function magnifyingGlass(imgId: string, resultId: string): void {
  const $img = $<HTMLImageElement>(imgId)
  const $result = $<HTMLElement>(resultId)

  const $lens = document.createElement('div')
  $lens.setAttribute('class', '')

  if ($result == null || $img == null) return

  $img.parentElement?.insertBefore($lens, $img)

  const cx = $result.offsetWidth / $lens.offsetWidth
  const cy = $result.offsetHeight / $lens.offsetHeight

  $result.style.backgroundImage = `url("${$img.src}")`
  $result.style.backgroundSize = `${$img.width * cx}px ${$img.height * cy}px`

  $img.addEventListener('mousemove', moveLens)
  $lens.addEventListener('mousemove', moveLens)
  $img.addEventListener('touchmove', moveLens)
  $lens.addEventListener('touchmove', moveLens)

  function moveLens(e: MouseEvent | TouchEvent) {
    e.preventDefault()

    const cursorPos = getCursorPos(e)

    if (!cursorPos) return

    let x: number
    let y: number

    x = cursorPos.cursorX - $lens.offsetWidth / 2
    y = cursorPos.cursorY - $lens.offsetHeight / 2

    if ($result == null || $img == null) return

    if (x > $img.width - $lens.offsetWidth) {
      x = $img.width - $lens.offsetWidth
    }

    if (x < 0) {
      x = 0
    }

    if (y > $img.height - $lens.offsetHeight) {
      y = $img.height - $lens.offsetHeight
    }

    if (y < 0) {
      y = 0
    }

    $lens.style.left = `${x}px`
    $lens.style.top = `${y}px`

    $result.style.backgroundPosition = `-${x * cx}px -${y * cy}px`
  }

  function getCursorPos(e: MouseEvent | TouchEvent): CursorPos {
    let x = 0
    let y = 0
    if ($img != null) {
      const { left, top } = $img.getBoundingClientRect()
      const { scrollX, scrollY } = window

      if (e instanceof MouseEvent) {
        const { pageY, pageX } = e
        x = pageX - left
        y = pageY - top
      }

      if (e instanceof TouchEvent) {
        const [{ pageY, pageX }] = e.touches
        x = pageX - left
        y = pageY - top
      }

      x = x - scrollX
      y = y - scrollY
    }
    return { cursorX: x, cursorY: y }
  }
}

export { magnifyingGlass }
export default magnifyingGlass
