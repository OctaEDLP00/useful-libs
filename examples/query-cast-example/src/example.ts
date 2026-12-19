import { queryCast, stringify, castPrimitive } from '@useful-libs/query-cast'

console.log('╔═══════════════════════════════════════════╗')
console.log('║   @useful-libs/query-cast - URL query   ║')
console.log('╚═══════════════════════════════════════════╝\n')

const qs =
  '?page=2&limit=10&active=true&tags=js,ts&name=John%20Doe&ratio=0.5&score=null&raw=00123&empty='
console.log('input  :', qs, '\n')

const parsed = queryCast(qs)
console.log('— queryCast() —')
console.dir(parsed, { depth: Infinity })

const parsedStrict = queryCast(qs, { strictNumbers: true })
console.log('\n— queryCast() with strictNumbers: true —')
console.log('  raw      =>', JSON.stringify(parsedStrict.raw))
console.log('  page     =>', parsedStrict.page, typeof parsedStrict.page)
console.log('  tags     =>', JSON.stringify(parsedStrict.tags))

const parsedArr = queryCast('?tags=a&tags=b&tags=c')
console.log('\n— repeated keys —')
console.log('  tags     =>', JSON.stringify(parsedArr.tags))

interface DemoQuery {
  name: string
  page: number
  active: boolean
}

const parsedDefaults = queryCast<DemoQuery>('?name=Octa', {
  defaults: { page: 1, active: true },
})
console.log('\n— with defaults —')
console.log('  name     =>', parsedDefaults.name)
console.log('  page     =>', parsedDefaults.page)
console.log('  active   =>', parsedDefaults.active)

console.log('\n— castPrimitive() —')
console.log("  'true'   =>", castPrimitive('true'), typeof castPrimitive('true'))
console.log("  '42'     =>", castPrimitive('42'), typeof castPrimitive('42'))
console.log("  '1,2,3'  =>", JSON.stringify(castPrimitive('1,2,3')))

console.log('\n— stringify() —')
const obj = { page: 3, active: false, name: 'John Doe', tags: ['a', 'b'] }
console.log('  input    =>', JSON.stringify(obj))
console.log('  result   =>', stringify(obj))
console.log('  with sep =>', stringify(obj, { arrayDelimiter: ',' }))
