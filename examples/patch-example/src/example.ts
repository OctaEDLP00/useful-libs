import { applyJsonPatch, applyMergePatch } from '@useful-libs/patch'

console.log('╔════════════════════════════════════════╗')
console.log('║   @useful-libs/patch - JSON patch       ║')
console.log('╚════════════════════════════════════════╝\n')

console.log('— applyJsonPatch (RFC 6902) —')
const doc = { user: { name: 'Ada', tags: ['math'] }, active: true }
console.log('  before                           =>', JSON.stringify(doc))

const patched = applyJsonPatch(doc, [
  { op: 'replace', path: '/user/name', value: 'Ada Lovelace' },
  { op: 'add', path: '/user/tags/-', value: 'code' },
  { op: 'add', path: '/user/profile', value: { city: 'London' } },
  { op: 'remove', path: '/active' },
])
console.log('  patched                          =>', JSON.stringify(patched))
console.log('  input untouched                  =>', JSON.stringify(doc))

console.log('\n— move / copy / test —')
const moved = applyJsonPatch({ a: 1, b: 2 }, [
  { op: 'copy', from: '/a', path: '/c' },
  { op: 'move', from: '/b', path: '/d' },
  { op: 'test', path: '/a', value: 1 },
])
console.log('  copy a→c, move b→d, test a=1     =>', JSON.stringify(moved))

console.log('\n— failed test —')
try {
  applyJsonPatch({ a: 1 }, [{ op: 'test', path: '/a', value: 2 }])
} catch (error) {
  console.log(
    '  test a=2                         =>',
    (error as Error).name + ':',
    (error as Error).message,
  )
}

console.log('\n— applyMergePatch (RFC 7386) —')
const target = { a: 'b', c: { d: 'e', f: 'g' } }
const merge = { a: 'z', c: { f: null } }
console.log('  target                           =>', JSON.stringify(target))
console.log('  patch                            =>', JSON.stringify(merge))
console.log('  result                           =>', JSON.stringify(applyMergePatch(target, merge)))
console.log('  input untouched                  =>', JSON.stringify(target))
