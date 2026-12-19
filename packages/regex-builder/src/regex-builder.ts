interface Part {
  source: string
  /** Single units (`\d`, groups, one char) take quantifiers directly. */
  atomic: boolean
}

function escapeLiteral(text: string): string {
  return text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
}

function checkCount(n: number, name: string): void {
  if (!Number.isInteger(n) || n < 0) {
    throw new RangeError(`Expected ${name} to be a non-negative integer, got ${n}`)
  }
}

/**
 * Composable builder for readable regular expressions.
 *
 * Chain units (`digits`, `literal`, `group`…) and quantifiers
 * (`exactly`, `range`, `optional`…); quantifiers attach to the
 * previous unit, wrapping composite parts in `(?:…)` so the
 * meaning stays correct. Produces a standard `RegExp` via `build`.
 *
 * @example
 * ```ts
 * regex().start().group(regex().digits().exactly(3)).literal('-').digits().end()
 * // /^(?:\d{3})-\d+$/
 * ```
 */
export class RegexBuilder {
  private readonly parts: Array<Part> = []

  /** Pattern source built so far. */
  get source(): string {
    return this.parts.map(p => p.source).join('')
  }

  /** Compiles the pattern (`new RegExp(source, flags)`). */
  build(flags?: string): RegExp {
    return new RegExp(this.source, flags)
  }

  private push(source: string, atomic: boolean): this {
    this.parts.push({ source, atomic })
    return this
  }

  private quantifier(suffix: string): this {
    const last = this.parts.pop()
    if (!last) throw new Error('A quantifier needs a preceding pattern')
    return this.push(last.atomic ? `${last.source}${suffix}` : `(?:${last.source})${suffix}`, true)
  }

  /** Anchors the start (`^`). */
  start(): this {
    return this.push('^', true)
  }

  /** Anchors the end (`$`). */
  end(): this {
    return this.push('$', true)
  }

  /**
   * Appends text with regex syntax escaped.
   *
   * @param text - Literal text.
   */
  literal(text: string): this {
    return this.push(escapeLiteral(text), Array.from(text).length <= 1)
  }

  /**
   * Appends a raw pattern (no escaping).
   *
   * @param pattern - Raw regex fragment.
   */
  raw(pattern: string): this {
    return this.push(pattern, false)
  }

  /** Appends `\d`. */
  digits(): this {
    return this.push('\\d', true)
  }

  /** Appends `\w`. */
  word(): this {
    return this.push('\\w', true)
  }

  /** Appends `\s`. */
  whitespace(): this {
    return this.push('\\s', true)
  }

  /**
   * Non-capturing group from a builder or raw pattern.
   *
   * @param inner - Inner pattern.
   */
  group(inner: string | RegexBuilder): this {
    const source = typeof inner === 'string' ? inner : inner.source
    return this.push(`(?:${source})`, true)
  }

  /**
   * Capturing group, optionally named (`(?<name>…)`).
   *
   * @param inner - Inner pattern.
   * @param name - Optional group name.
   */
  capture(inner: string | RegexBuilder, name?: string): this {
    const source = typeof inner === 'string' ? inner : inner.source
    return this.push(name ? `(?<${name}>${source})` : `(${source})`, true)
  }

  /**
   * Alternation of raw patterns (`(?:a|b)`).
   *
   * @param choices - Alternative patterns.
   */
  oneOf(...choices: Array<string | RegexBuilder>): this {
    return this.push(
      `(?:${choices.map(c => (typeof c === 'string' ? c : c.source)).join('|')})`,
      true,
    )
  }

  /**
   * Exactly `n` repetitions (`{n}`).
   *
   * @param n - Non-negative integer.
   */
  exactly(n: number): this {
    checkCount(n, 'exactly')
    return this.quantifier(`{${n}}`)
  }

  /**
   * `n` or more repetitions (`{n,}`).
   *
   * @param n - Non-negative integer.
   */
  atLeast(n: number): this {
    checkCount(n, 'atLeast')
    return this.quantifier(`{${n},}`)
  }

  /**
   * Up to `n` repetitions (`{0,n}`).
   *
   * @param n - Non-negative integer.
   */
  atMost(n: number): this {
    checkCount(n, 'atMost')
    return this.quantifier(`{0,${n}}`)
  }

  /**
   * Between `min` and `max` repetitions (`{min,max}`).
   *
   * @param min - Non-negative integer.
   * @param max - Integer `>= min`.
   */
  range(min: number, max: number): this {
    checkCount(min, 'range min')
    checkCount(max, 'range max')
    if (min > max) throw new RangeError(`Expected range min <= max, got ${min} > ${max}`)
    return this.quantifier(`{${min},${max}}`)
  }

  /** Zero or one (`?`). */
  optional(): this {
    return this.quantifier('?')
  }

  /** One or more (`+`). */
  oneOrMore(): this {
    return this.quantifier('+')
  }

  /** Zero or more (`*`). */
  zeroOrMore(): this {
    return this.quantifier('*')
  }
}

/**
 * Starts a new regex builder chain.
 *
 * @example
 * ```ts
 * regex().start().oneOf('user', 'admin').literal('-').digits().range(3, 6).end()
 * // /^(?:user|admin)-\d{3,6}$/
 * ```
 */
export function regex(): RegexBuilder {
  return new RegexBuilder()
}
