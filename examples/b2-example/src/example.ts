import { b2, format, parse, parseStrict } from '@useful-libs/b2'

console.log('╔══════════════════════════════════╗')
console.log('║   @useful-libs/b2 - bytes util   ║')
console.log('╚══════════════════════════════════╝\n')

console.log('— format() —')
console.log('  0             =>', format(0))
console.log('  1024          =>', format(1024))
console.log('  1536          =>', format(1536))
console.log('  1048576       =>', format(1048576))
console.log('  1073741824    =>', format(1073741824))
console.log('  12345         =>', format(12345))
console.log('  1234567890123 =>', format(1234567890123))

console.log('\n— format() with options —')
console.log('  long format   =>', format(1234567, { long: true }))
console.log('  short default =>', format(1234567))

console.log('\n— parse() —')
console.log("  '1.5 MB'   =>", parse('1.5 MB'))
console.log("  '10kb'     =>", parse('10kb'))
console.log("  '2 GB'     =>", parse('2 GB'))
console.log("  '500B'     =>", parse('500B'))

console.log('\n— parseStrict() —')
console.log("  '1.5 MB'   =>", parseStrict('1.5 MB'))
console.log("  '10kb'     =>", parseStrict('10kb'))

console.log('\n— b2() helper (string input → number) —')
console.log("  b2('5 MB') =>", b2('5 MB'))

console.log('\n— b2() helper (number input → string) —')
console.log('  b2(2048)  =>', b2(2048))
