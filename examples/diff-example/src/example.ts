import { applyLinePatch, applyPatch, diffLines, diffObjects } from '@useful-libs/diff'

console.log('╔══════════════════════════════════════════╗')
console.log('║   @useful-libs/diff - object & line diffs ║')
console.log('╚══════════════════════════════════════════╝\n')

console.log('— Object diff —')
const before = { name: 'Ada', tags: ['math'], profile: { active: true, score: 3 } }
const after = { name: 'Ada Lovelace', tags: ['math', 'code'], profile: { active: true, score: 5 } }
const objectOps = diffObjects(before, after)
console.log('  diffObjects(before, after)       =>', JSON.stringify(objectOps))
const patched = applyPatch(before, objectOps)
console.log('  applyPatch(before, ops)          =>', JSON.stringify(patched))
console.log(
  '  input untouched                  =>',
  JSON.stringify(before) ===
    JSON.stringify({ name: 'Ada', tags: ['math'], profile: { active: true, score: 3 } }),
)

console.log('\n— Line diff —')
const oldText = 'alpha\nbeta\ngamma\ndelta'
const newText = 'alpha\nBETA\ngamma\nomega'
const lineOps = diffLines(oldText, newText)
console.log('  diffLines(...)                   =>', JSON.stringify(lineOps))
const lines = oldText.split('\n')
const patchedLines = applyLinePatch(lines, lineOps)
console.log('  applyLinePatch(...)              =>', JSON.stringify(patchedLines))
console.log('  input lines untouched            =>', JSON.stringify(lines))

console.log('\n— Added & removed lines —')
console.log('  diffLines("a", "a\\nb")            =>', JSON.stringify(diffLines('a', 'a\nb')))
console.log('  diffLines("a\\nb", "a")            =>', JSON.stringify(diffLines('a\nb', 'a')))
