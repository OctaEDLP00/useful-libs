import { describe, it, expect } from 'vitest'
import { NewDate } from '../index.js'

describe('NewDate', () => {
  it('should create an instance from a Date', () => {
    const d = new Date('2024-03-15T10:30:00')
    const nd = new NewDate(d)
    expect(nd).toBeInstanceOf(NewDate)
  })

  it('should format date with YYYY/MM/DD placeholders', () => {
    const d = new Date('2024-03-15T10:30:00')
    const nd = new NewDate(d)
    const result = nd.format('YYYY/MM/DD')
    expect(result).toMatch(/^\d{4}\/\d{2}\/\d{2}$/)
  })

  it('should format date with HH:mm:ss placeholders', () => {
    const d = new Date('2024-03-15T10:30:45')
    const nd = new NewDate(d)
    const result = nd.format('HH:mm:ss')
    expect(result).toMatch(/^\d{2}:\d{2}:\d{2}$/)
  })

  it('should return a plain Date from toDate', () => {
    const d = new Date('2024-03-15')
    const nd = new NewDate(d)
    const result = nd.toDate()
    expect(result).toBeInstanceOf(Date)
    expect(result).not.toBe(d)
  })

  it('should produce locale date string', () => {
    const d = new Date('2024-03-15T12:00:00')
    const nd = new NewDate(d)
    const result = nd.localeDate('en-US', d)
    expect(result).toBeDefined()
  })

  it('should accept options object for localeDate', () => {
    const d = new Date('2024-03-15T12:00:00')
    const nd = new NewDate(d)
    const result = nd.localeDate({ localeString: 'es-ES', date: d })
    expect(result).toBeDefined()
  })
})
