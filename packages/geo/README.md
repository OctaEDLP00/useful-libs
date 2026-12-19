# @useful-libs/geo

Tiny geographic utilities: Haversine distance, bounding boxes and coordinate validation. Zero dependencies.

## Install

```bash
npm install @useful-libs/geo
pnpm add @useful-libs/geo
```

## Usage

```ts
import { haversine, boundingBox, isValidCoordinates } from '@useful-libs/geo'

haversine({ latitude: 40.71, longitude: -74.0 }, { latitude: 51.5, longitude: -0.12 })
// ~5570 km (NYC to London)

boundingBox({ latitude: 0, longitude: 0 }, 100) // 100km box around origin
isValidCoordinates({ latitude: 91, longitude: 0 }) // false
```

## API

| Export | Signature | Description |
|--------|-----------|-------------|
| `haversine` | `(a: Coordinates, b: Coordinates, unit?: DistanceUnit) => number` | Great-circle distance (`'km'` default, `'m'`/`'mi'`). |
| `boundingBox` | `(center: Coordinates, radiusKm: number) => BoundingBox` | Axis-aligned box (clamps at poles, wraps antimeridian). |
| `isValidCoordinates` | `(coordinates: Coordinates) => boolean` | Finite, lat `-90..90`, lng `-180..180`. |
| `Coordinates` / `BoundingBox` / `DistanceUnit` | types | Decimal-degree shapes and `'km' \| 'm' \| 'mi'`. |

## License

MIT
