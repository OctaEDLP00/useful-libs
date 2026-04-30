import { describe, it, expect, vi, beforeEach } from 'vitest'
import { magnifyingGlass } from '../src/magnifying-glass.js'

describe('magnifyingGlass utility', () => {
  let img: HTMLImageElement

  beforeEach(() => {
    document.body.innerHTML = `
      <img id="img" src="test.jpg" width="200" height="200" />
    `
    img = document.querySelector('#img')!
  })

  it('creates lens element on init', () => {
    magnifyingGlass(img, { zoom: 2, lensSize: 100 })
    const lens = document.querySelector('.magnifying-lens')
    expect(lens).toBeTruthy()
  })

  it('moves lens on mousemove', () => {
    magnifyingGlass(img, { zoom: 2, lensSize: 100 })

    img.dispatchEvent(
      new MouseEvent('mousemove', {
        clientX: 50,
        clientY: 50,
        bubbles: true,
      }),
    )

    const lens = document.querySelector('.magnifying-lens') as HTMLElement
    expect(lens.style.left).not.toBe('')
    expect(lens.style.top).not.toBe('')
  })

  it('removes lens on destroy()', () => {
    const instance = magnifyingGlass(img, { zoom: 2, lensSize: 100 })
    instance.destroy()

    const lens = document.querySelector('.magnifying-lens')
    expect(lens).toBeNull()
  })

  it('does not throw if destroy is called twice', () => {
    const instance = magnifyingGlass(img, { zoom: 2, lensSize: 100 })
    instance.destroy()
    expect(() => instance.destroy()).not.toThrow()
  })
})
