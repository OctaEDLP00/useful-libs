import { describe, it, expect } from 'vitest'
import { URLManager, URLParserError } from '../index.js'

describe('URLManager', () => {
  it('should parse a valid URL', () => {
    const url = new URLManager('https://example.com/path?q=hello')
    expect(url.toString()).toBe('https://example.com/path?q=hello')
  })

  it('should throw URLParserError for invalid URL', () => {
    expect(() => new URLManager('not-a-url')).toThrow(URLParserError)
  })

  it('should get params as object', () => {
    const url = new URLManager('https://example.com?a=1&b=2')
    expect(url.getParams()).toEqual({ a: '1', b: '2' })
  })

  it('should set params', () => {
    const url = new URLManager('https://example.com')
    url.setParams({ a: '1', b: '2' })
    expect(url.getParams()).toEqual({ a: '1', b: '2' })
  })

  it('should delete params when value is null', () => {
    const url = new URLManager('https://example.com?a=1&b=2')
    url.setParams({ a: null })
    expect(url.getParams()).toEqual({ b: '2' })
  })

  it('should toggle params', () => {
    const url = new URLManager('https://example.com?view=grid')
    url.toggleParam('view', 'grid')
    expect(url.getParams()).toEqual({})
    url.toggleParam('view', 'list')
    expect(url.getParams()).toEqual({ view: 'list' })
  })

  it('should check if secure', () => {
    expect(new URLManager('https://example.com').isSecure()).toBe(true)
    expect(new URLManager('http://example.com').isSecure()).toBe(false)
  })

  it('should clear tracking params', () => {
    const url = new URLManager('https://example.com?utm_source=twitter&q=hello')
    url.clearTracking()
    expect(url.getParams()).toEqual({ q: 'hello' })
  })

  it('should clear registered and supplied tracking params', () => {
    const url = new URLManager('https://example.com?ref=partner&campaign=spring&q=hello')
    url.addTracking('ref')
    url.clearTracking('campaign')
    expect(url.getParams()).toEqual({ q: 'hello' })
  })

  it('should return the hash with or without its leading #', () => {
    const url = new URLManager('https://example.com#section')
    expect(url.getHash()).toBe('#section')
    expect(url.getHash(true)).toBe('section')
  })

  it('should normalize URL', () => {
    const url = new URLManager('https://WWW.Example.com/Path/')
    url.normalize({ removeWWW: true, lowercase: true, trailingSlash: false })
    expect(url.toString()).toBe('https://example.com/path')
  })

  it('should get numeric param', () => {
    const url = new URLManager('https://example.com?page=3')
    expect(url.getNumericParam('page')).toBe(3)
    expect(url.getNumericParam('nonexistent', 1)).toBe(1)
  })

  it('should check internal domain', () => {
    const url = new URLManager('https://blog.example.com')
    expect(url.isInternal('example.com')).toBe(true)
    expect(url.isInternal('other.com')).toBe(false)
  })

  it('should extract root domain', () => {
    expect(new URLManager('https://sub.example.com').getDomain()).toBe('example.com')
    expect(new URLManager('https://example.com').getDomain()).toBe('example.com')
  })

  it('should join path segments', () => {
    expect(URLManager.joinPath('a', 'b', 'c')).toBe('a/b/c')
    expect(URLManager.joinPath('a/', '/b/')).toBe('a/b')
  })

  it('should match path patterns', () => {
    const url = new URLManager('https://example.com/user/42')
    const result = url.matchPath('/user/:id')
    expect(result.matches).toBe(true)
    expect(result.params).toEqual({ id: '42' })
  })

  it('should not match different patterns', () => {
    const url = new URLManager('https://example.com/user/42')
    const result = url.matchPath('/post/:id')
    expect(result.matches).toBe(false)
  })
})
