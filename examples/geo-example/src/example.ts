import {
  boundingBox,
  haversine,
  isValidCoordinates,
  isValidLatitude,
  isValidLongitude,
} from '@useful-libs/geo'

console.log('╔══════════════════════════════════════════╗')
console.log('║   @useful-libs/geo - earth math           ║')
console.log('╚══════════════════════════════════════════╝\n')

const nyc = { latitude: 40.7128, longitude: -74.006 }
const london = { latitude: 51.5074, longitude: -0.1278 }
const madrid = { latitude: 40.4168, longitude: -3.7038 }

console.log('— haversine —')
console.log('  NYC → London (km)                =>', haversine(nyc, london).toFixed(1))
console.log('  NYC → London (mi)                =>', haversine(nyc, london, 'mi').toFixed(1))
console.log('  NYC → London (m)                 =>', haversine(nyc, london, 'm').toFixed(0))
console.log('  Madrid → London (km)             =>', haversine(madrid, london).toFixed(1))

console.log('\n— boundingBox —')
console.log('  100 km around Madrid             =>', JSON.stringify(boundingBox(madrid, 100)))

console.log('\n— Validation —')
console.log('  isValidLatitude(90)              =>', isValidLatitude(90))
console.log('  isValidLatitude(-90.1)           =>', isValidLatitude(-90.1))
console.log('  isValidLongitude(180)            =>', isValidLongitude(180))
console.log('  isValidLongitude(-180.1)         =>', isValidLongitude(-180.1))

const samples = [
  { label: 'Madrid', value: { latitude: 40.4168, longitude: -3.7038 } },
  { label: 'latitude 91', value: { latitude: 91, longitude: 0 } },
  { label: 'longitude 181', value: { latitude: 0, longitude: 181 } },
  { label: 'latitude NaN', value: { latitude: Number.NaN, longitude: 0 } },
]
for (const sample of samples) {
  try {
    console.log(
      `  isValidCoordinates(${sample.label})`.padEnd(38),
      '=>',
      isValidCoordinates(sample.value),
    )
  } catch (error) {
    console.log(
      `  isValidCoordinates(${sample.label})`.padEnd(38),
      '=>',
      (error as Error).name + ':',
      (error as Error).message,
    )
  }
}
