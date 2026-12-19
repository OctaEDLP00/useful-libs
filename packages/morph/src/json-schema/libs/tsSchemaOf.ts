import type { Json } from '../../types.js'
import { splitObjectBody } from './splitObjectBody.js'
import { splitTopLevelKeepingColon } from './splitTopLevelKeepingColon.js'

/**
 * Converts a TS type string to a JSON Schema object.
 * @param src - TS type source.
 * @returns JSON Schema object.
 */
export function tsSchemaOf(src: string): Record<string, Json> {
  let s = src.trim()

  // strip "export interface Name {...}" / "export type Name = ..." wrappers
  const iface = /^(?:export\s+)?(?:interface\s+\w+|type\s+\w+\s*=)([\s\S]+)$/.exec(s)
  if (iface) s = iface[1].trim()

  if (s.length > 1 && s[0] === '{' && s[s.length - 1] === '}') {
    const body = s.slice(1, -1)
    const props: Record<string, Json> = {}
    const required: Array<string> = []
    const entries = splitObjectBody(body)
    for (const entry of entries) {
      const trimmed = entry.trim()
      if (!trimmed) continue
      const parts = splitTopLevelKeepingColon(trimmed)
      const keyPart = parts[0]?.trim() ?? ''
      const typePart = parts.slice(1).join(':').trim()
      const optional = keyPart.endsWith('?')
      const key = keyPart.replace(/\?$/, '').replace(/^['"]|['"]$/g, '')
      props[key] = tsSchemaOf(typePart)
      if (!optional) required.push(key)
    }
    const out: Record<string, Json> = { type: 'object', properties: props }
    if (required.length > 0) out.required = required
    return out
  }

  if (s.startsWith('Array<') && s.endsWith('>')) {
    return { type: 'array', items: tsSchemaOf(s.slice(6, -1)) }
  }
  const arrSuffix = s.match(/^(.*)\[\]$/)
  if (arrSuffix) {
    return { type: 'array', items: tsSchemaOf(arrSuffix[1]) }
  }

  if (s === 'string') return { type: 'string' }
  if (s === 'number' || s === 'integer') return { type: 'number' }
  if (s === 'boolean') return { type: 'boolean' }
  if (s === 'null') return { type: 'null' }
  if (s === 'unknown' || s === 'any') return {}

  if (s.includes('|')) {
    const variants = s
      .split('|')
      .map(x => x.trim())
      .filter(Boolean)
      .map(v => tsSchemaOf(v))
    // pure enum?
    const withEnum = variants.filter(v => Array.isArray(v.enum))
    const literals = withEnum.filter(v => (v.enum as Array<Json>).length === 1)
    if (literals.length === variants.length) {
      return { enum: literals.flatMap(v => v.enum as Array<unknown>) as Array<Json> }
    }
    if (variants.length === 2) {
      const nullable = variants.findIndex(v => v.type === 'null')
      if (nullable >= 0 && variants.length === 2) {
        const other = variants[1 - nullable]
        return { ...other, type: other.type, nullable: true }
      }
    }
    return { anyOf: variants }
  }

  if (s.startsWith('Record<string, ')) {
    const value = s.slice('Record<string, '.length, -1)
    return { type: 'object', additionalProperties: tsSchemaOf(value) }
  }

  return {}
}
