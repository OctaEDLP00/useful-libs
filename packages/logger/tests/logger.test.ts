import { describe, it, expect, beforeEach, vi } from 'vitest'
import { Logger, createPrefix, PREFIXES } from '../index.js'

beforeEach(() => {
  vi.restoreAllMocks()
  // Re-instantiate singleton for clean state
  const instance = Logger.getInstance()
  instance.toggleLogging = true
})

describe('createPrefix', () => {
  it('should return a styled prefix string', () => {
    const prefix = createPrefix('TEST', 'red')
    expect(prefix).toContain('TEST')
  })
})

describe('PREFIXES', () => {
  it('should contain all predefined prefixes', () => {
    expect(PREFIXES.log).toBeDefined()
    expect(PREFIXES.info).toBeDefined()
    expect(PREFIXES.warn).toBeDefined()
    expect(PREFIXES.error).toBeDefined()
    expect(PREFIXES.debug).toBeDefined()
  })
})

describe('Logger', () => {
  it('should be a singleton', () => {
    const a = Logger.getInstance()
    const b = Logger.getInstance()
    expect(a).toBe(b)
  })

  it('should log messages', () => {
    const spy = vi.spyOn(console, 'log').mockImplementation(() => {})
    const logger = Logger.getInstance()
    logger.log('test message')
    expect(spy).toHaveBeenCalled()
  })

  it('should log warnings', () => {
    const spy = vi.spyOn(console, 'warn').mockImplementation(() => {})
    const logger = Logger.getInstance()
    logger.warn('warning')
    expect(spy).toHaveBeenCalled()
  })

  it('should log errors', () => {
    const spy = vi.spyOn(console, 'error').mockImplementation(() => {})
    const logger = Logger.getInstance()
    logger.error('error')
    expect(spy).toHaveBeenCalled()
  })

  it('should not log when toggled off', () => {
    const spy = vi.spyOn(console, 'log').mockImplementation(() => {})
    const logger = Logger.getInstance()
    logger.toggleLogging = false
    logger.log('should not appear')
    expect(spy).not.toHaveBeenCalled()
  })

  it('should log with custom prefix via underscore method', () => {
    const spy = vi.spyOn(console, 'log').mockImplementation(() => {})
    const logger = Logger.getInstance()
    logger._log('info', 'custom prefix message')
    expect(spy).toHaveBeenCalled()
  })

  it('should accept a custom prefix string via underscore method', () => {
    const spy = vi.spyOn(console, 'log').mockImplementation(() => {})
    const logger = Logger.getInstance()
    const prefix = createPrefix('CUSTOM', 'blue')
    logger._log(prefix, 'custom prefix message')
    expect(spy).toHaveBeenCalledWith(prefix, 'custom prefix message')
  })
})
