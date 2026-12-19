/** Point on Earth in decimal degrees. */
interface Coordinates {
  /** Degrees north of the equator (`-90` to `90`). */
  latitude: number
  /** Degrees east of Greenwich (`-180` to `180`). */
  longitude: number
}

/** Axis-aligned box in decimal degrees. */
interface BoundingBox {
  minLatitude: number
  maxLatitude: number
  minLongitude: number
  maxLongitude: number
}

/** Distance units supported by {@link haversine}. */
type DistanceUnit = 'km' | 'm' | 'mi'

export type { Coordinates, BoundingBox, DistanceUnit }
