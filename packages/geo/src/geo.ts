import type { BoundingBox, Coordinates, DistanceUnit } from './types.js'

const EARTH_RADIUS_KM = 6371
const KM_PER_MILE = 1.609344

function toRadians(degrees: number) {
  return (degrees * Math.PI) / 180
}

function toDegrees(radians: number) {
  return (radians * 180) / Math.PI
}

function wrapLongitude(degrees: number) {
  return ((((degrees + 180) % 360) + 360) % 360) - 180
}

export class LatitudeError extends Error {
  constructor(message = 'Invalid latitude value', options?: ErrorOptions) {
    super(message, options)
    this.name = 'LatitudeError'
  }
}

export class LongitudeError extends Error {
  constructor(message = 'Invalid longitude value', options?: ErrorOptions) {
    super(message, options)
    this.name = 'LongitudeError'
  }
}

export class Geolocation {
  private static toRadians(degrees: number): number {
    return (degrees * Math.PI) / 180
  }

  private static toDegrees(radians: number): number {
    return (radians * 180) / Math.PI
  }

  private static wrapLongitude(degrees: number): number {
    return ((((degrees + 180) % 360) + 360) % 360) - 180
  }

  /**
   * Great-circle distance between two points (Haversine formula).
   *
   * @param a - Start point.
   * @param b - End point.
   * @param unit - Result unit. @default 'km'
   * @example
   * ```ts
   * haversine({ latitude: 40.71, longitude: -74.0 }, { latitude: 51.5, longitude: -0.12 })
   * // ~5570 (km, NYC to London)
   * ```
   */
  static haversine(a: Coordinates, b: Coordinates, unit: DistanceUnit = 'km'): number {
    const dLat = this.toRadians(b.latitude - a.latitude)
    const dLng = this.toRadians(b.longitude - a.longitude)
    const s =
      Math.sin(dLat / 2) ** 2 +
      Math.cos(this.toRadians(a.latitude)) *
        Math.cos(this.toRadians(b.latitude)) *
        Math.sin(dLng / 2) ** 2
    const km = 2 * EARTH_RADIUS_KM * Math.asin(Math.sqrt(Math.min(1, s)))
    if (unit === 'm') return km * 1000
    if (unit === 'mi') return km / KM_PER_MILE
    return km
  }

  /**
   * Axis-aligned box containing a radius around a center point.
   *
   * Latitudes clamp to the poles (full longitude span near them);
   * longitudes wrap around the antimeridian.
   *
   * @param center - Box center.
   * @param radiusKm - Radius in kilometers (must be `>= 0`).
   * @example
   * ```ts
   * boundingBox({ latitude: 0, longitude: 0 }, 100)
   * // { minLatitude: -0.899..., maxLatitude: 0.899..., ... }
   * ```
   */
  static boundingBox(center: Coordinates, radiusKm: number): BoundingBox {
    const latDelta = this.toDegrees(radiusKm / EARTH_RADIUS_KM)
    const cosLat = Math.cos(this.toRadians(center.latitude))
    const lngDelta =
      cosLat < 1e-12 || Math.abs(center.latitude) + latDelta >= 90 ?
        180
      : Math.min(180, latDelta / cosLat)
    return {
      minLatitude: Math.max(-90, center.latitude - latDelta),
      maxLatitude: Math.min(90, center.latitude + latDelta),
      minLongitude: this.wrapLongitude(center.longitude - lngDelta),
      maxLongitude: this.wrapLongitude(center.longitude + lngDelta),
    }
  }

  /**
   * Checks whether a longitude value is a finite number within the valid geographic range.
   *
   * @param longitude The longitude value to validate, ranging from -180 to 180 degrees.
   * @returns `true` if the longitude is valid; otherwise, `false`.
   */
  static isValidLongitude(longitude: number): longitude is number {
    return Number.isFinite(longitude) && longitude >= -180 && longitude <= 180
  }

  /**
   * Checks whether a latitude value is a finite number within the valid geographic range.
   *
   * @param latitude The latitude value to validate, ranging from -90 to 90 degrees.
   * @returns `true` if the latitude is valid; otherwise, `false`.
   */
  static isValidLatitude(latitude: number): latitude is number {
    return Number.isFinite(latitude) && latitude >= -90 && latitude <= 90
  }

  /**
   * Validates geographic coordinates using finite decimal-degree values.
   *
   * @param coordinates The geographic point containing latitude and longitude.
   * @returns `true` if both coordinates are valid.
   * @throws {LatitudeError} If the latitude is not finite or outside the range [-90, 90].
   * @throws {LongitudeError} If the longitude is not finite or outside the range [-180, 180].
   *
   * @example
   * ```ts
   * isValidCoordinates({ latitude: 40.7128, longitude: -74.0060 }) // true
   * isValidCoordinates({ latitude: 91, longitude: 0 }) // throws LatitudeError
   * ```
   */
  static isValidCoordinates(coordinates: Coordinates): boolean {
    const { latitude, longitude } = coordinates
    return this.isValidLatitude(latitude) && this.isValidLongitude(longitude)
  }
}

/**
 * Great-circle distance between two points (Haversine formula).
 *
 * @param a - Start point.
 * @param b - End point.
 * @param unit - Result unit. @default 'km'
 * @example
 * ```ts
 * haversine({ latitude: 40.71, longitude: -74.0 }, { latitude: 51.5, longitude: -0.12 })
 * // ~5570 (km, NYC to London)
 * ```
 */
export function haversine(a: Coordinates, b: Coordinates, unit: DistanceUnit = 'km'): number {
  const dLat = toRadians(b.latitude - a.latitude)
  const dLng = toRadians(b.longitude - a.longitude)
  const s =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRadians(a.latitude)) * Math.cos(toRadians(b.latitude)) * Math.sin(dLng / 2) ** 2
  const km = 2 * EARTH_RADIUS_KM * Math.asin(Math.sqrt(Math.min(1, s)))
  if (unit === 'm') return km * 1000
  if (unit === 'mi') return km / KM_PER_MILE
  return km
}

/**
 * Axis-aligned box containing a radius around a center point.
 *
 * Latitudes clamp to the poles (full longitude span near them);
 * longitudes wrap around the antimeridian.
 *
 * @param center - Box center.
 * @param radiusKm - Radius in kilometers (must be `>= 0`).
 * @example
 * ```ts
 * boundingBox({ latitude: 0, longitude: 0 }, 100)
 * // { minLatitude: -0.899..., maxLatitude: 0.899..., ... }
 * ```
 */
export function boundingBox(center: Coordinates, radiusKm: number): BoundingBox {
  const latDelta = toDegrees(radiusKm / EARTH_RADIUS_KM)
  const cosLat = Math.cos(toRadians(center.latitude))
  const lngDelta =
    cosLat < 1e-12 || Math.abs(center.latitude) + latDelta >= 90 ?
      180
    : Math.min(180, latDelta / cosLat)
  return {
    minLatitude: Math.max(-90, center.latitude - latDelta),
    maxLatitude: Math.min(90, center.latitude + latDelta),
    minLongitude: wrapLongitude(center.longitude - lngDelta),
    maxLongitude: wrapLongitude(center.longitude + lngDelta),
  }
}

/**
 * Checks whether a longitude value is a finite number within the valid geographic range.
 *
 * @param longitude The longitude value to validate, ranging from -180 to 180 degrees.
 * @returns `true` if the longitude is valid; otherwise, `false`.
 */
export function isValidLongitude(longitude: number): boolean {
  return Number.isFinite(longitude) && longitude >= -180 && longitude <= 180
}

/**
 * Checks whether a latitude value is a finite number within the valid geographic range.
 *
 * @param latitude The latitude value to validate, ranging from -90 to 90 degrees.
 * @returns `true` if the latitude is valid; otherwise, `false`.
 */
export function isValidLatitude(latitude: number): boolean {
  return Number.isFinite(latitude) && latitude >= -90 && latitude <= 90
}

/**
 * Validates geographic coordinates using finite decimal-degree values.
 *
 * @param coordinates The geographic point containing latitude and longitude.
 * @returns `true` if both coordinates are valid.
 * @throws {LatitudeError} If the latitude is not finite or outside the range [-90, 90].
 * @throws {LongitudeError} If the longitude is not finite or outside the range [-180, 180].
 *
 * @example
 * ```ts
 * isValidCoordinates({ latitude: 40.7128, longitude: -74.0060 }) // true
 * isValidCoordinates({ latitude: 91, longitude: 0 }) // throws LatitudeError
 * ```
 */
export function isValidCoordinates(coordinates: Coordinates) {
  const { latitude, longitude } = coordinates
  return isValidLatitude(latitude) && isValidLongitude(longitude)
}
