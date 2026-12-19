import {
  toCamel,
  toPascal,
  toSnake,
  toKebab,
  toConstant,
  convertCase,
} from '@useful-libs/case-convert'

console.log('╔══════════════════════════════════════════╗')
console.log('║  @useful-libs/case-convert - cases       ║')
console.log('╚══════════════════════════════════════════╝\n')

const input = 'foo-bar_baz qux'
console.log('— all 5 converters on one input —')
console.log('  input    =>', JSON.stringify(input))
console.log('  toCamel    =>', toCamel(input))
console.log('  toPascal   =>', toPascal(input))
console.log('  toSnake    =>', toSnake(input))
console.log('  toKebab    =>', toKebab(input))
console.log('  toConstant =>', toConstant(input))

console.log('\n— convertCase dispatch (same input) —')
console.log("  convertCase('camel', input)    =>", convertCase('camel', input))
console.log("  convertCase('pascal', input)   =>", convertCase('pascal', input))
console.log("  convertCase('snake', input)    =>", convertCase('snake', input))
console.log("  convertCase('kebab', input)    =>", convertCase('kebab', input))
console.log("  convertCase('constant', input) =>", convertCase('constant', input))
