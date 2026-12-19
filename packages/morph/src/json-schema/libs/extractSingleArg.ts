/**
 * Unwraps the single argument of a Zod builder call.
 * @param args - Raw argument string.
 * @returns Inner content.
 */
export function extractSingleArg(args: string): string {
  // for array(items), object({...}), union([...]) the arg is the whole content
  const t = args.trim()
  if (t.startsWith('[') && t.endsWith(']')) return t.slice(1, -1)
  if (t.startsWith('{') && t.endsWith('}')) return t
  return t
}
