import {
  generateId,
  isObjectId,
  isUlid,
  isUuid,
  objectId,
  parseObjectId,
  parseUlid,
  randomId,
  ulid,
  uuid,
  uuid7,
} from '@useful-libs/id'

console.log('╔══════════════════════════════════════╗')
console.log('║   @useful-libs/id - id generators     ║')
console.log('╚══════════════════════════════════════╝\n')

console.log('— Sequential counter —')
const user = generateId({ prefix: 'usr_', pad: 4 })
console.log('  generateId({ prefix, pad })      =>', user(), user(), user())

console.log('\n— Random & standard formats —')
const samples = {
  randomId: randomId(),
  uuid: uuid(),
  uuid7: uuid7(),
  ulid: ulid(),
  objectId: objectId(),
}
for (const [name, value] of Object.entries(samples)) {
  console.log(`  ${name.padEnd(9)}                      =>`, value)
}

console.log('\n— Validators —')
console.log('  isUuid(uuid())                   =>', isUuid(samples.uuid))
console.log('  isUlid(ulid())                   =>', isUlid(samples.ulid))
console.log('  isObjectId(objectId())           =>', isObjectId(samples.objectId))
console.log('  isUuid("nope")                   =>', isUuid('nope'))

console.log('\n— Timestamps —')
console.log('  parseUlid(ulid())                =>', parseUlid(ulid()).toISOString())
console.log(
  '  parseObjectId("507f1f77bcf86cd799439011") =>',
  parseObjectId('507f1f77bcf86cd799439011').toISOString(),
)

console.log('\n— Sortability —')
const ids = [uuid7(), uuid7(), uuid7()].sort()
console.log('  uuid7 ids sorted chronologically =>', ids.join(' < '))
