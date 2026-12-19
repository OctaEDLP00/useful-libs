import { describe, it, expect } from 'vitest'
import {
  haversine,
  boundingBox,
  isValidCoordinates,
  isValidLatitude,
  isValidLongitude,
} from '../index.js'

const NYC = { latitude: 40.7128, longitude: -74.006 }
const LONDON = { latitude: 51.5074, longitude: -0.1278 }

describe('haversine', () => {
  it('should measure a known intercity distance in km', () => {
    const km = haversine(NYC, LONDON)
    expect(km).toBeGreaterThan(5500)
    expect(km).toBeLessThan(5650)
  })

  it('should be zero for the same point and symmetric', () => {
    expect(haversine(NYC, NYC)).toBe(0)
    expect(haversine(NYC, LONDON)).toBe(haversine(LONDON, NYC))
  })

  it('should convert units consistently', () => {
    const km = haversine(NYC, LONDON)
    expect(haversine(NYC, LONDON, 'm')).toBeCloseTo(km * 1000, 6)
    const mi = haversine(NYC, LONDON, 'mi')
    expect(mi).toBeGreaterThan(3400)
    expect(mi).toBeLessThan(3520)
  })
})

describe('boundingBox', () => {
  it('should box a 100km radius around the origin', () => {
    const box = boundingBox({ latitude: 0, longitude: 0 }, 100)
    expect(box.minLatitude).toBeCloseTo(-0.8993, 2)
    expect(box.maxLatitude).toBeCloseTo(0.8993, 2)
    expect(box.minLongitude).toBeCloseTo(-0.8993, 2)
    expect(box.maxLongitude).toBeCloseTo(0.8993, 2)
  })

  it('should contain the center and exclude far points', () => {
    const center = { latitude: 48.85, longitude: 2.35 }
    const box = boundingBox(center, 10)
    expect(box.minLatitude).toBeLessThan(center.latitude)
    expect(box.maxLatitude).toBeGreaterThan(center.latitude)
    expect(box.minLongitude).toBeLessThan(center.longitude)
    expect(box.maxLongitude).toBeGreaterThan(center.longitude)
    expect(box.maxLatitude).toBeLessThan(center.latitude + 1)
  })
})

describe('isValidLatitude', () => {
  it('should reject out-of-range or non-finite values', () => {
    expect(isValidLatitude(91)).toBe(false)
  })
})

describe('isValidLongitude', () => {
  it('should reject out-of-range or non-finite values', () => {
    expect(isValidLongitude(181)).toBe(false)
  })
})

describe('isValidCoordinates', () => {
  it('should accept finite in-range coordinates', () => {
    expect(isValidCoordinates({ latitude: 48.85, longitude: 2.35 })).toBe(true)
    expect(isValidCoordinates({ latitude: -90, longitude: -180 })).toBe(true)
    expect(isValidCoordinates({ latitude: 90, longitude: 180 })).toBe(true)
  })

  it('should reject out-of-range or non-finite values', () => {
    expect(isValidCoordinates({ latitude: 91, longitude: 0 })).toBe(false)
    expect(isValidCoordinates({ latitude: 0, longitude: 181 })).toBe(false)
    expect(isValidCoordinates({ latitude: NaN, longitude: 0 })).toBe(false)
    expect(isValidCoordinates({ latitude: 0, longitude: Infinity })).toBe(false)
  })
})
