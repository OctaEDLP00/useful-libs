import { slugify } from '@useful-libs/slugify'

console.log('╔══════════════════════════════════════════╗')
console.log('║   @useful-libs/slugify - URL slugs       ║')
console.log('╚══════════════════════════════════════════╝\n')

console.log('— basic —')
console.log("  'Hello World'        =>", slugify('Hello World'))
console.log("  'Canción Española!'  =>", slugify('Canción Española!'))
console.log("  '  Hello   World  '  =>", slugify('  Hello   World  '), '\n')

console.log('— options —')
console.log("  separator '_'        =>", slugify('Hello World', { separator: '_' }))
console.log('  lowercase: false     =>', slugify('Hello World', { lowercase: false }))
console.log('  strict: false (ja)   =>', slugify('日本語 テスト', { strict: false }))
console.log('  strict: true (ja)    =>', JSON.stringify(slugify('日本語 テスト')))
