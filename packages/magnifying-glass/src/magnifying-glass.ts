import type { CursorPos, MagnifyingOptions, ReturnMagnifyingGlass } from './magnifying.d.js'

/**
 * Apply magnifying glass effect to an image
 * @param imgSelector Imagen selector to enlarge
 * @param options lens
 */
function magnifyingGlass(
  $img: HTMLImageElement,
  options: MagnifyingOptions = {},
): ReturnMagnifyingGlass {
  if (!$img) throw new Error('Image element not found')

  const zoom = options.zoom ?? 2
  const lensSize = options.lensSize ?? 150

  // Create Lens
  const $lens = document.createElement('div')
  Object.assign($lens.style, {
    position: 'absolute',
    width: `${lensSize}px`,
    height: `${lensSize}px`,
    borderRadius: '50%',
    border: '2px solid white',
    boxShadow: '0 0 10px rgba(0,0,0,0.3)',
    pointerEvents: 'none',
    overflow: 'hidden',
    display: 'none',
    backgroundRepeat: 'no-repeat',
    ...options.lensStyle,
  })

  $img.parentElement?.appendChild($lens)

  // Event handlers
  const showLens = () => ($lens.style.display = 'block')
  const hideLens = () => ($lens.style.display = 'none')
  const moveLens = (e: MouseEvent | TouchEvent) => {
    e.preventDefault()
    const { cursorX, cursorY } = getCursorPos(e, $img)

    const { width: imgW, height: imgH } = $img
    const halfSize = lensSize / 2

    // Position lens
    const lensX = Math.min(Math.max(cursorX - halfSize, 0), imgW - lensSize)
    const lensY = Math.min(Math.max(cursorY - halfSize, 0), imgH - lensSize)

    $lens.style.left = `${lensX}px`
    $lens.style.top = `${lensY}px`

    // Calculate zoom
    const bgPosX = (cursorX / imgW) * 100
    const bgPosY = (cursorY / imgH) * 100

    $lens.style.backgroundImage = `url("${$img.src}")`
    $lens.style.backgroundSize = `${imgW * zoom}px ${imgH * zoom}px`
    $lens.style.backgroundPosition = `${bgPosX}% ${bgPosY}%`
  }

  // Events
  $img.addEventListener('mouseenter', showLens)
  $img.addEventListener('mouseleave', hideLens)
  $img.addEventListener('mousemove', moveLens)
  $img.addEventListener('touchstart', showLens)
  $img.addEventListener('touchend', hideLens)
  $img.addEventListener('touchmove', moveLens)

  // Cleaning
  return {
    destroy: () => {
      $img.removeEventListener('mouseenter', showLens)
      $img.removeEventListener('mouseleave', hideLens)
      $img.removeEventListener('mousemove', moveLens)
      $img.removeEventListener('touchstart', showLens)
      $img.removeEventListener('touchend', hideLens)
      $img.removeEventListener('touchmove', moveLens)
      $lens.remove()
    },
    update: options => {},
  }
}

/**
 * Axuliary Function
 * @default { cursorX: 0; cursorY: 0 }
 */
function getCursorPos(e: MouseEvent | TouchEvent, img: HTMLImageElement): CursorPos {
  const { left, top } = img.getBoundingClientRect()
  const { scrollX, scrollY } = window

  if (e instanceof MouseEvent) {
    return {
      cursorX: e.pageX - left - scrollX,
      cursorY: e.pageY - top - scrollY,
    }
  }

  if (e instanceof TouchEvent && e.touches.length > 0) {
    return {
      cursorX: e.touches[0].pageX - left - scrollX,
      cursorY: e.touches[0].pageY - top - scrollY,
    }
  }

  return { cursorY: 0, cursorX: 0 }
}

export { magnifyingGlass }
export default magnifyingGlass
