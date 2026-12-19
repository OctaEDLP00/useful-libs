import { describe, it, expect } from 'vitest'
import { lookup, extension } from '../index.js'

describe('lookup', () => {
  it('should resolve common extensions', () => {
    expect(lookup('png')).toBe('image/png')
    expect(lookup('photo.jpg')).toBe('image/jpeg')
    expect(lookup('data.json')).toBe('application/json')
    expect(lookup('doc.pdf')).toBe('application/pdf')
    expect(lookup('app.wasm')).toBe('application/wasm')
  })

  it('should be case-insensitive and ignore directories', () => {
    expect(lookup('PHOTO.JPG')).toBe('image/jpeg')
    expect(lookup('/tmp/a/data.PDF')).toBe('application/pdf')
    expect(lookup('C:\\files\\a.TXT')).toBe('text/plain')
  })

  it('should use the last extension', () => {
    expect(lookup('archive.tar.gz')).toBe('application/gzip')
  })

  it('should return undefined when unknown', () => {
    expect(lookup('nope')).toBeUndefined()
    expect(lookup('file.unknownext')).toBeUndefined()
    expect(lookup('.gitignore')).toBeUndefined()
    expect(lookup('file.')).toBeUndefined()
  })
})

describe('extension', () => {
  it('should return the preferred extension', () => {
    expect(extension('text/html')).toBe('html')
    expect(extension('image/jpeg')).toBe('jpeg')
    expect(extension('text/javascript')).toBe('js')
  })

  it('should ignore parameters and casing', () => {
    expect(extension('text/html; charset=utf-8')).toBe('html')
    expect(extension('Application/JSON')).toBe('json')
  })

  it('should return undefined when unknown', () => {
    expect(extension('application/unknown')).toBeUndefined()
  })
})
