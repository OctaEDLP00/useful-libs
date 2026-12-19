import { lookup, extension } from '@useful-libs/mime'

console.log('╔══════════════════════════════════════════╗')
console.log('║   @useful-libs/mime - lookup/extension   ║')
console.log('╚══════════════════════════════════════════╝\n')

console.log('— lookup(path) → MIME type —')
const paths = ['photo.JPG', '/tmp/a/data.pdf', 'archive.tar.gz', 'index.html', 'song.mp3', 'nope']
for (const p of paths) {
  console.log(`  lookup('${p}') =>`, lookup(p))
}
console.log("  lookup('')               =>", lookup(''), '\n')

console.log('— extension(mimeType) → extension —')
const types = ['text/html; charset=utf-8', 'image/png', 'application/json', 'application/unknown']
for (const t of types) {
  console.log(`  extension('${t}') =>`, extension(t))
}
