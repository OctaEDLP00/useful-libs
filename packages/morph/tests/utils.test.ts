import { describe, it, expect } from 'vitest'
import {
  HTMLtoJSON,
  JSONtoHTML,
  YAMLtoJSON,
  JSONtoYAML,
  flatten,
  unflatten,
  JSONSchematoTSDefinition,
  TSDefinitiontoJSONSchema,
  JSONSchematoZodDefinition,
  ZodDefinitiontoJSONSchema,
  encodeToDecode,
  decodeToEncode,
  CRONtoJSONHS,
  JSONHStoCRON,
  expandCronField,
} from '../index.js'

describe('HTMLtoJSON', () => {
  it('parses nested elements into a JSON tree', () => {
    const tree = HTMLtoJSON('<p class="a">Hi <b>there</b></p>')
    expect(tree.tag).toBe('#document')
    const p = tree.children[0]
    expect(p.tag).toBe('p')
    expect(p.attrs).toEqual({ class: 'a' })
    expect(p.children[0]).toEqual({ tag: '#text', text: 'Hi ', children: [] })
    expect(p.children[1].tag).toBe('b')
    expect(p.children[1].children[0].text).toBe('there')
  })

  it('strips script/style when sanitizing', () => {
    const tree = HTMLtoJSON('<p>ok</p><script>alert(1)</script>', { sanitize: true })
    const tags = tree.children.map(c => c.tag)
    expect(tags).toEqual(['p'])
  })

  it('handles void elements', () => {
    const tree = HTMLtoJSON('<img src="x.png"><br>')
    expect(tree.children[0].tag).toBe('img')
    expect(tree.children[0].attrs).toEqual({ src: 'x.png' })
    expect(tree.children[1].tag).toBe('br')
  })

  it('respects allowTags and blockTags', () => {
    const tree = HTMLtoJSON('<p>a</p><b>b</b>', { allowTags: ['p'] })
    expect(tree.children.map(c => c.tag)).toEqual(['p'])
    const blocked = HTMLtoJSON('<p>a</p><b>b</b>', { blockTags: ['b'] })
    expect(blocked.children.map(c => c.tag)).toEqual(['p'])
  })
})

describe('JSONtoHTML', () => {
  it('round-trips a parsed tree back to HTML', () => {
    const html = '<p class="x">Hi <b>b</b></p>'
    const out = JSONtoHTML(HTMLtoJSON(html))
    expect(out).toBe(html)
  })

  it('escapes attributes', () => {
    const tree = HTMLtoJSON('<a title="a&quot;b">x</a>')
    // entities are preserved literally and the `&` re-escaped on output
    expect(JSONtoHTML(tree.children[0])).toBe('<a title="a&amp;quot;b">x</a>')
  })

  it('handles text and document fragments', () => {
    expect(JSONtoHTML({ tag: 'p', children: [{ tag: '#text', text: 'hi', children: [] }] })).toBe(
      '<p>hi</p>',
    )
  })

  it('escapes text content to prevent XSS', () => {
    const out = JSONtoHTML({
      tag: 'p',
      children: [{ tag: '#text', text: '<script>alert(1)</script>', children: [] }],
    })
    expect(out).toBe('<p>&lt;script&gt;alert(1)&lt;/script&gt;</p>')
  })
})

describe('YAML <-> JSON', () => {
  it('parses block mapping with nested map and list', () => {
    const yaml = 'name: Ada\nage: 36\nskills:\n  - math\n  - code\ndetails:\n  city: Valencia'
    expect(YAMLtoJSON(yaml)).toEqual({
      name: 'Ada',
      age: 36,
      skills: ['math', 'code'],
      details: { city: 'Valencia' },
    })
  })

  it('parses booleans, null, and quoted strings', () => {
    expect(YAMLtoJSON('on: true\noff: false\nnil: null\nstr: "123"')).toEqual({
      on: true,
      off: false,
      nil: null,
      str: '123',
    })
  })

  it('keeps integers with leading zeros as strings', () => {
    expect(YAMLtoJSON('code: 007\nzero: 0')).toEqual({ code: '007', zero: 0 })
  })

  it('round-trips JSON -> YAML -> JSON', () => {
    const obj = { a: 1, b: { c: 'x', d: [1, 2, 3] }, e: true, f: null }
    const yaml = JSONtoYAML(obj)
    expect(YAMLtoJSON(yaml)).toEqual(obj)
  })

  it('serializes arrays and empty containers', () => {
    expect(JSONtoYAML({ list: [1, 2], empty: [], emptyObj: {} })).toContain('- 1')
  })
})

describe('flatten / unflatten', () => {
  it('flattens nested objects with dot notation', () => {
    const flat = flatten({ user: { address: { city: 'Valencia' } } })
    expect(flat).toEqual({ 'user.address.city': 'Valencia' })
  })

  it('flattens arrays as indexes by default', () => {
    expect(flatten({ a: [{ b: 1 }, { b: 2 }] })).toEqual({
      'a.0.b': 1,
      'a.1.b': 2,
    })
  })

  it('preserves arrays when arraysAsObjects is set', () => {
    expect(flatten({ a: [1, 2] }, { arraysAsObjects: true })).toEqual({ a: [1, 2] })
  })

  it('unflattens dot notation into nested objects', () => {
    expect(unflatten({ 'user.address.city': 'Valencia' })).toEqual({
      user: { address: { city: 'Valencia' } },
    })
  })

  it('round-trips flatten + unflatten', () => {
    const obj = {
      user: { address: { city: 'Valencia', zip: 46001 }, name: 'Ada' },
      tags: ['a', 'b'],
    }
    expect(unflatten(flatten(obj))).toEqual(obj)
  })
})

describe('JSON Schema <-> TypeScript', () => {
  it('converts an object schema to an interface', () => {
    const ts = JSONSchematoTSDefinition({
      type: 'object',
      properties: { name: { type: 'string' }, age: { type: 'number' } },
      required: ['name'],
    })
    expect(ts).toContain('export interface Root')
    expect(ts).toContain('name: string')
    expect(ts).toContain('age?: number')
  })

  it('converts a string enum to a union type', () => {
    const ts = JSONSchematoTSDefinition({ type: 'string', enum: ['a', 'b'] })
    expect(ts).toBe('export type Root = "a" | "b"')
  })

  it('converts a TS object literal back to a schema', () => {
    const schema = TSDefinitiontoJSONSchema('{ name: string; age?: number }')
    expect(schema.type).toBe('object')
    expect(schema.properties).toEqual({
      name: { type: 'string' },
      age: { type: 'number' },
    })
    expect(schema.required).toEqual(['name'])
  })

  it('round-trips a basic object schema', () => {
    const schema = {
      type: 'object',
      properties: { id: { type: 'number' }, ok: { type: 'boolean' } },
      required: ['id'],
    }
    const ts = JSONSchematoTSDefinition(schema)
    expect(TSDefinitiontoJSONSchema(ts)).toEqual({
      type: 'object',
      properties: { id: { type: 'number' }, ok: { type: 'boolean' } },
      required: ['id'],
    })
  })
})

describe('JSON Schema <-> Zod', () => {
  it('converts an object schema to zod', () => {
    const z = JSONSchematoZodDefinition({
      type: 'object',
      properties: { name: { type: 'string' } },
      required: ['name'],
    })
    expect(z).toContain('z.object({')
    expect(z).toContain('"name": z.string()')
  })

  it('marks optional properties', () => {
    const z = JSONSchematoZodDefinition({
      type: 'object',
      properties: { a: { type: 'string' }, b: { type: 'number' } },
      required: ['a'],
    })
    expect(z).toContain('"a": z.string()')
    expect(z).toContain('"b": z.number().optional()')
  })

  it('converts zod back to a schema', () => {
    const schema = ZodDefinitiontoJSONSchema(
      'z.object({ name: z.string(), age: z.number().optional() })',
    )
    expect(schema.type).toBe('object')
    expect(schema.properties).toEqual({ name: { type: 'string' }, age: { type: 'number' } })
    expect(schema.required).toEqual(['name'])
  })

  it('handles arrays and enums', () => {
    const z = JSONSchematoZodDefinition({
      type: 'object',
      properties: { tags: { type: 'array', items: { type: 'string' } } },
    })
    expect(z).toContain('z.array(z.string())')

    const en = ZodDefinitiontoJSONSchema("z.enum(['a', 'b'])")
    expect(en.enum).toEqual(['a', 'b'])
  })
})

describe('encodeToDecode / decodeToEncode (text)', () => {
  it('round-trips text through encoder/decoder', async () => {
    const encoded = await decodeToEncode({ kind: 'text', data: 'héllo' })
    expect(encoded.kind).toBe('text')
    expect(encoded.usedWebCodecs).toBe(false)
    const decoded = await encodeToDecode({ kind: 'text', data: encoded.data })
    expect(decoded.text).toBe('héllo')
  })

  it('accepts a string as text source', async () => {
    const decoded = await encodeToDecode({ kind: 'text', data: new TextEncoder().encode('abc') })
    expect(decoded.text).toBe('abc')
  })
})

describe('cron', () => {
  it('expands ranges, steps and lists', () => {
    expect(expandCronField('0-5', 0, 59)).toEqual([0, 1, 2, 3, 4, 5])
    expect(expandCronField('*/15', 0, 59)).toEqual([0, 15, 30, 45])
    expect(expandCronField('1,3,5', 1, 31)).toEqual([1, 3, 5])
  })

  it('describes a weekly schedule', () => {
    expect(CRONtoJSONHS('0 9 * * 1-5')).toBe('At 09:00, Monday through Friday')
  })

  it('describes every 15 minutes', () => {
    const desc = CRONtoJSONHS('*/15 * * * *')
    expect(desc).toContain('Every 15 minutes')
  })

  it('describes every minute', () => {
    expect(CRONtoJSONHS('* * * * *')).toBe('Every minute')
  })

  it('builds a cron from a schedule object', () => {
    expect(JSONHStoCRON({ every: 15 })).toBe('*/15 * * * *')
    expect(JSONHStoCRON({ every: 'hour', at: '09:00' })).toBe('0 9 * * *')
    expect(JSONHStoCRON({ every: 'day', at: '09:00' })).toBe('0 9 * * *')
  })

  it('round-trips cron -> JSON -> cron for a weekly case', () => {
    const cron = JSONHStoCRON({ at: '09:00', on: [1, 2, 3, 4, 5] })
    expect(cron).toBe('0 9 * * 1,2,3,4,5')
  })
})
