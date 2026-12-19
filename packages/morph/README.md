# @useful-libs/morph

Dependency-free converters for common data shapes: HTML↔JSON, YAML↔JSON,
flatten/unflatten, JSON Schema↔TypeScript, JSON Schema↔Zod, media
encode/decode, and cron↔human schedule.

## Install

```bash
npm install @useful-libs/morph
pnpm add @useful-libs/morph
```

## Usage

### HTML ↔ JSON

```ts
import { HTMLtoJSON, JSONtoHTML } from '@useful-libs/morph'

const tree = HTMLtoJSON('<p class="x">Hi <b>there</b></p>', { sanitize: true })
// { tag: '#document', children: [ { tag: 'p', attrs: { class: 'x' }, children: [...] } ] }

JSONtoHTML(tree) // '<p class="x">Hi <b>there</b></p>'
```

### YAML ↔ JSON

```ts
import { YAMLtoJSON, JSONtoYAML } from '@useful-libs/morph'

YAMLtoJSON('name: octa\nage: 3\n')
// { name: 'octa', age: 3 }

JSONtoYAML({ name: 'octa', age: 3 })
// "name: octa\nage: 3"
```

### Flatten / unflatten

```ts
import { flatten, unflatten } from '@useful-libs/morph'

flatten({ a: { b: 1 }, tags: ['x', 'y'] })
// { 'a.b': 1, 'tags.0': 'x', 'tags.1': 'y' }

unflatten({ 'a.b': 1, 'tags.0': 'x', 'tags.1': 'y' })
// { a: { b: 1 }, tags: ['x', 'y'] }
```

### JSON Schema → TypeScript / Zod

```ts
import {
  JSONSchematoTSDefinition,
  TSDefinitiontoJSONSchema,
  JSONSchematoZodDefinition,
  ZodDefinitiontoJSONSchema,
} from '@useful-libs/morph'

JSONSchematoTSDefinition({ type: 'object', properties: { name: { type: 'string' } }, required: ['name'] })
// 'export interface Root {\n  name: string\n}'

TSDefinitiontoJSONSchema('{ name: string; age?: number }')
// { type: 'object', properties: { name: { type: 'string' }, age: { type: 'number' } }, required: ['name'] }

JSONSchematoZodDefinition({ type: 'string' }) // 'z.string()'
ZodDefinitiontoJSONSchema('z.object({ name: z.string() })')
// { type: 'object', properties: { name: { type: 'string' } }, required: ['name'] }
```

### Media encode / decode

Note the naming: `decodeToEncode` encodes (text → bytes) and `encodeToDecode` decodes (bytes → text).

```ts
import { encodeToDecode, decodeToEncode } from '@useful-libs/morph'

// Text round-trip
const encoded = await decodeToEncode({ kind: 'text', data: 'héllo' })
const decoded = await encodeToDecode({ kind: 'text', data: encoded.data })
decoded.text // 'héllo'

// Audio/video require the WebCodecs API; in Node a clear error is thrown
await decodeToEncode({ kind: 'audio', data: [0, 1, 2] }) // packs bytes when WebCodecs is missing
```

### Cron ↔ human schedule

```ts
import { CRONtoJSONHS, JSONHStoCRON, expandCronField } from '@useful-libs/morph'

CRONtoJSONHS('0 9 * * 1-5') // 'At 09:00, Monday through Friday'
JSONHStoCRON({ every: 'day', at: '09:00' }) // '0 9 * * *'
expandCronField('*/15', 0, 59) // [0, 15, 30, 45]
```

## API

| Function                 | Signature | Description |
| ------------------------ | --------- | ----------- |
| `HTMLtoJSON`             | `HTMLtoJSON(html: string, options?: HtmlToJsonOptions): HtmlNode` | Parse HTML into a JSON node tree |
| `JSONtoHTML`             | `JSONtoHTML(node: HtmlNode, options?: JsonToHtmlOptions): string` | Serialize a JSON node tree back to HTML |
| `YAMLtoJSON`             | `YAMLtoJSON(yaml: string): Json` | Parse a YAML subset into JSON |
| `JSONtoYAML`             | `JSONtoYAML(json: Json, options?: JsonToYamlOptions): string` | Serialize JSON to YAML |
| `flatten`                | `flatten(obj: Record<string, Json>, options?: FlattenOptions): Record<string, Json>` | Flatten nested objects |
| `unflatten`              | `unflatten(flat: Record<string, Json>, options?: FlattenOptions): Record<string, Json>` | Reconstruct nested objects |
| `JSONSchematoTSDefinition` | `JSONSchematoTSDefinition(schema: Record<string, Json>, options?: SchemaToTsOptions): string` | JSON Schema → TypeScript type definition |
| `TSDefinitiontoJSONSchema` | `TSDefinitiontoJSONSchema(ts: string): Record<string, Json>` | TypeScript type definition → JSON Schema |
| `JSONSchematoZodDefinition` | `JSONSchematoZodDefinition(schema: Record<string, Json>, options?: { prefix?: string }): string` | JSON Schema → Zod schema string |
| `ZodDefinitiontoJSONSchema` | `ZodDefinitiontoJSONSchema(zod: string): Record<string, Json>` | Zod schema string → JSON Schema |
| `encodeToDecode`         | `encodeToDecode(source: DecodeSource): Promise<DecodeResult>` | Decode bytes/text back to readable form |
| `decodeToEncode`         | `decodeToEncode(source: EncodeSource): Promise<EncodeResult>` | Encode text/chunks to a binary form |
| `CRONtoJSONHS`           | `CRONtoJSONHS(cron: string): string` | Describe a cron expression in plain English |
| `JSONHStoCRON`           | `JSONHStoCRON(schedule: Record<string, Json>, options?: JsonHsToCronOptions): string` | Build a cron expression from a schedule |
| `expandCronField`        | `expandCronField(expr: string, min: number, max: number, names?: string[]): number[]` | Expand a single cron field into numbers |

Options: `HtmlToJsonOptions` (`sanitize?`, `allowTags?`, `blockTags?`, `collapseWhitespace?` default `true`), `JsonToHtmlOptions` (`noValidate?`), `JsonToYamlOptions` (`indent?` default `2`), `FlattenOptions` (`separator?` default `'.'`, `arraysAsObjects?`, `maxDepth?`), `SchemaToTsOptions` (`rootName?` default `'Root'`).

Audio/video encoding requires the WebCodecs API (available in browsers; in Node a
clear error is thrown when it is unavailable).

## License

MIT
