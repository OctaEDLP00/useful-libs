import {
  HTMLtoJSON,
  JSONtoHTML,
  YAMLtoJSON,
  JSONtoYAML,
  flatten,
  unflatten,
  JSONSchematoTSDefinition,
  JSONSchematoZodDefinition,
  CRONtoJSONHS,
  JSONHStoCRON,
  expandCronField,
} from '@useful-libs/morph'

console.log('╔══════════════════════════════════════════╗')
console.log('║   @useful-libs/morph - data converters ║')
console.log('╚══════════════════════════════════════════╝\n')

console.log('— HTML ↔ JSON —')
const html = '<p class="lead">Hi <b>there</b> 👋</p>'
const tree = HTMLtoJSON(html, { sanitize: true })
console.log('  html  =>', html)
console.log('  tree  =>')
console.dir(tree, { depth: Infinity })
console.log('  back  =>', JSONtoHTML(tree), '\n')

console.log('— YAML ↔ JSON —')
const yaml = 'name: octa\nage: 3\nlangs:\n  - ts\n  - js\n'
const parsed = YAMLtoJSON(yaml)
console.log(
  '  yaml  =>\n' +
    yaml
      .split('\n')
      .map(l => '    ' + l)
      .join('\n'),
)
console.log('  json  =>', JSON.stringify(parsed))
console.log('  yaml  =>', JSONtoYAML(parsed).trimEnd(), '\n')

console.log('— flatten / unflatten —')
const nested = { a: { b: 1, c: { d: 2 } }, tags: ['x', 'y'] }
const flat = flatten(nested)
console.log('  input  =>', JSON.stringify(nested))
console.log('  flat   =>', JSON.stringify(flat))
console.log('  again  =>', JSON.stringify(unflatten(flat)), '\n')

console.log('— JSON Schema → TypeScript / Zod —')
const schema = {
  type: 'object',
  properties: { name: { type: 'string' }, age: { type: 'number' } },
  required: ['name'],
}
console.log('  TS:', JSONSchematoTSDefinition(schema).replace(/\n/g, '\n      '))
console.log('  Zod:', JSONSchematoZodDefinition({ type: 'string' }), '\n')

console.log('— Cron ↔ human schedule —')
console.log("  '0 9 * * 1-5'      =>", CRONtoJSONHS('0 9 * * 1-5'))
console.log("  {every:'day',at:'09:00'} =>", JSONHStoCRON({ every: 'day', at: '09:00' }))
console.log("  '*/15' (0-59)      =>", JSON.stringify(expandCronField('*/15', 0, 59)))
