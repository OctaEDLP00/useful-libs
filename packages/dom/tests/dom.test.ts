import { describe, it, expect, beforeEach } from 'vitest'
import { Dom, instance, on, once } from '../index.js'

beforeEach(() => {
  document.body.innerHTML = ''
})

describe('Dom class', () => {
  const dom = new Dom()

  it('should query elements', () => {
    document.body.innerHTML = '<div id="root"><p class="text">Hello</p></div>'
    const p = dom.$query('p')
    expect(p).not.toBeNull()
    expect(p?.textContent).toBe('Hello')
  })

  it('should query all elements', () => {
    document.body.innerHTML = '<span></span><span></span>'
    const spans = dom.$queryAll('span')
    expect(spans).toHaveLength(2)
  })

  it('should find element by id', () => {
    document.body.innerHTML = '<div id="app"></div>'
    const el = dom.$id('app')
    expect(el).not.toBeNull()
    expect(el?.id).toBe('app')
  })

  it('should find elements by class name', () => {
    document.body.innerHTML = '<div class="foo"></div><div class="foo"></div>'
    const els = dom.$class('foo')
    expect(els).toHaveLength(2)
  })

  it('should find elements by tag name', () => {
    document.body.innerHTML = '<p></p><p></p><p></p>'
    const els = dom.$byTagName('p')
    expect(els).toHaveLength(3)
  })

  it('should create elements', () => {
    const el = dom.$create('div', { className: 'box', innerText: 'Content' })
    expect(el.tagName).toBe('DIV')
    expect(el.className).toBe('box')
    expect(el.innerText).toBe('Content')
  })

  it('should append a child', () => {
    document.body.innerHTML = '<div id="parent"></div>'
    const parent = document.getElementById('parent')!
    const child = document.createElement('span')
    dom.$append(child, parent)
    expect(parent.children).toHaveLength(1)
  })

  it('should remove an element', () => {
    document.body.innerHTML = '<div id="rem"><p>Remove me</p></div>'
    const p = document.querySelector('p')!
    dom.$remove(p)
    expect(document.querySelector('p')).toBeNull()
  })

  it('should add and trigger event listener', () => {
    document.body.innerHTML = '<button id="btn">Click</button>'
    const btn = document.getElementById('btn')!
    let clicked = false
    dom.$addEL(btn, 'click', () => {
      clicked = true
    })
    btn.click()
    expect(clicked).toBe(true)
  })

  it('should provide a singleton instance', () => {
    expect(instance).toBeInstanceOf(Dom)
  })
})

describe('event helpers (on, once)', () => {
  it('should attach event with on()', () => {
    document.body.innerHTML = '<button id="b"></button>'
    const btn = document.getElementById('b')!
    let count = 0
    on(
      'click',
      () => {
        count++
      },
      btn,
    )
    btn.click()
    expect(count).toBe(1)
  })

  it('should attach event with once()', () => {
    document.body.innerHTML = '<button id="b2"></button>'
    const btn = document.getElementById('b2')!
    let count = 0
    once(
      'click',
      () => {
        count++
      },
      btn,
    )
    btn.click()
    expect(count).toBe(1)
  })
})
