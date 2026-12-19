import { describe, it, expect } from 'vitest'
import {
  HttpStatus,
  getReasonPhrase,
  createCustomReasonPhrase,
  isInformational,
  isSuccess,
  isRedirection,
  isClientError,
  isServerError,
} from '../index.js'

describe('HttpStatus', () => {
  it('should expose standard codes', () => {
    expect(HttpStatus.OK).toBe(200)
    expect(HttpStatus.Created).toBe(201)
    expect(HttpStatus.MovedPermanently).toBe(301)
    expect(HttpStatus.NotFound).toBe(404)
    expect(HttpStatus.ImATeapot).toBe(418)
    expect(HttpStatus.InternalServerError).toBe(500)
  })

  it('should stay in sync with reason phrases', () => {
    for (const code of Object.values(HttpStatus)) {
      expect(getReasonPhrase(code)).toBeTypeOf('string')
    }
  })
})

describe('getReasonPhrase', () => {
  it('should return phrases for known codes', () => {
    expect(getReasonPhrase(200)).toBe('OK')
    expect(getReasonPhrase(404)).toBe('Not Found')
    expect(getReasonPhrase(418)).toBe("I'm a teapot")
    expect(getReasonPhrase(503)).toBe('Service Unavailable')
  })

  it('should return undefined for unknown codes', () => {
    expect(getReasonPhrase(999)).toBeUndefined()
    expect(getReasonPhrase(99)).toBeUndefined()
  })
})

describe('createCustomReasonPhrase', () => {
  it('should override an existing phrase and return the previous one', () => {
    expect(createCustomReasonPhrase(200, 'Everything is fine')).toBe('OK')
    expect(getReasonPhrase(200)).toBe('Everything is fine')
    createCustomReasonPhrase(200, 'OK')
    expect(getReasonPhrase(200)).toBe('OK')
  })

  it('should add phrases for unofficial codes', () => {
    expect(createCustomReasonPhrase(599, 'Custom timeout')).toBeUndefined()
    expect(getReasonPhrase(599)).toBe('Custom timeout')
  })
})

describe('class checks', () => {
  it('should classify 1xx', () => {
    expect(isInformational(100)).toBe(true)
    expect(isInformational(103)).toBe(true)
    expect(isInformational(200)).toBe(false)
  })

  it('should classify 2xx', () => {
    expect(isSuccess(200)).toBe(true)
    expect(isSuccess(299)).toBe(true)
    expect(isSuccess(300)).toBe(false)
  })

  it('should classify 3xx', () => {
    expect(isRedirection(301)).toBe(true)
    expect(isRedirection(304)).toBe(true)
    expect(isRedirection(200)).toBe(false)
  })

  it('should classify 4xx', () => {
    expect(isClientError(404)).toBe(true)
    expect(isClientError(451)).toBe(true)
    expect(isClientError(500)).toBe(false)
  })

  it('should classify 5xx', () => {
    expect(isServerError(500)).toBe(true)
    expect(isServerError(511)).toBe(true)
    expect(isServerError(404)).toBe(false)
  })
})
