import { createInterface } from 'node:readline'
import { stdin as defaultStdin, stdout as defaultStdout } from 'node:process'
import { styleText } from 'node:util'
import { loading as createSpinner } from './spinner.js'
import { Hooks } from './hooks.js'
import { RlError } from './errors.js'
import { HIDE_CURSOR, SHOW_CURSOR, visualLines } from './utils/ansi.js'
import type {
  RlOptions,
  AskOptions,
  MenuOption,
  MenuConfig,
  MultiselectOption,
  MultiselectConfig,
  ConfirmOptions,
  RlHook,
  SpinnerOptions,
  SpinnerHandle,
} from './types.js'
import { KEY_CODES } from './types.js'

type ReadlineInterface = ReturnType<typeof createInterface>

function isCsiTerminator(char: string): boolean {
  const code = char.charCodeAt(0)
  return code >= 0x40 && code <= 0x7e
}

class KeyBuffer {
  private pending = ''

  push(data: Uint8Array): Array<string> {
    this.pending += new TextDecoder().decode(data)
    const keys: Array<string> = []
    while (this.pending.length > 0) {
      const ch = this.pending[0]
      if (ch === '\x1b') {
        if (this.pending.length < 2) break
        const csi = this.pending[1] === '['
        if (csi) {
          let seqEnd = -1
          for (let k = 2; k < this.pending.length; k++) {
            if (isCsiTerminator(this.pending[k])) {
              seqEnd = k
              break
            }
          }
          if (seqEnd === -1) break
          const seq = this.pending.slice(0, seqEnd + 1)
          this.pending = this.pending.slice(seqEnd + 1)
          keys.push(seq)
        } else {
          this.pending = this.pending.slice(1)
          keys.push('\x1b')
        }
      } else {
        this.pending = this.pending.slice(1)
        keys.push(ch)
      }
    }
    return keys
  }
}

/**
 * Interactive readline prompt manager (questions, menus, passwords, spinners).
 */
class Rl {
  private rl: ReadlineInterface | null = null
  private hooks = new Hooks()
  private opts: Required<RlOptions>
  private onResize: (() => void) | null = null

  /**
   * Creates a prompt manager.
   *
   * @param options - Input/output streams and defaults; see {@link RlOptions}.
   */
  constructor(options: RlOptions = {}) {
    this.opts = {
      input: options.input ?? defaultStdin,
      output: options.output ?? defaultStdout,
      history: options.history ?? false,
      historySize: options.historySize ?? 100,
      prompt: options.prompt ?? '> ',
      tabSize: options.tabSize ?? 4,
    }
  }

  // ---------------------------------------------------------------------------
  // Hook system (delegated to {@link Hooks})
  // ---------------------------------------------------------------------------

  /**
   * Register a lifecycle hook on this instance.
   *
   * @param hook - The hook to register.
   * @returns `this` for chaining.
   */
  use(hook: RlHook): this {
    this.hooks.use(hook)
    return this
  }

  /**
   * Remove a previously registered hook by name.
   *
   * @param name - The unique name of the hook.
   * @returns `true` if a hook was removed, `false` otherwise.
   */
  removeHook(name: string): boolean {
    return this.hooks.removeHook(name)
  }

  /** Number of currently registered hooks. */
  get hookCount(): number {
    return this.hooks.size
  }

  // ---------------------------------------------------------------------------
  // Public API
  // ---------------------------------------------------------------------------

  /**
   * Asks a free-text question, re-prompting until validation passes.
   *
   * @param prompt - Question shown to the user.
   * @param options - Default value, validation and filter; see {@link AskOptions}.
   * @returns The trimmed (and filtered) answer.
   *
   * @example
   * ```ts
   * const name = await rl.ask('What is your name?')
   * ```
   */
  async ask(prompt: string, options: AskOptions = {}): Promise<string> {
    const finalPrompt = await this.hooks.runBeforeRender(
      `${await this.hooks.runBeforeQuestion(prompt)} `,
    )

    let answer: string

    for (;;) {
      answer = (await this.question(finalPrompt)).trim()

      if (answer === '' && options.default !== undefined) {
        answer = options.default
      }

      if (options.validate) {
        const result = await options.validate(answer)
        if (result !== true) {
          const errorMsg = typeof result === 'string' ? result : 'Invalid input'
          this.write(styleText('red', `✖ ${errorMsg}\n`))
          continue
        }
      }

      break
    }

    await this.hooks.runAfterAnswer(answer, prompt)

    if (options.filter) {
      answer = await options.filter(answer)
    }

    return answer
  }

  /**
   * Asks a yes/no question, accepting `y/yes/true/1` and `n/no/false/0`.
   *
   * @param prompt - Question shown to the user.
   * @param options - Default when the answer is empty (default: `false`); see {@link ConfirmOptions}.
   * @returns `true` for yes, `false` for no.
   */
  async confirm(prompt: string, options: ConfirmOptions = {}): Promise<boolean> {
    const defaultVal = options.default ?? false
    const hint = defaultVal ? 'Y/n' : 'y/N'

    const finalPrompt = await this.hooks.runBeforeRender(
      `${await this.hooks.runBeforeQuestion(prompt)} (${styleText('gray', hint)}) `,
    )

    for (;;) {
      const answer = (await this.question(finalPrompt)).trim().toLowerCase()

      if (answer === '') return defaultVal
      if (['y', 'yes', 'true', '1'].includes(answer)) return true
      if (['n', 'no', 'false', '0'].includes(answer)) return false

      this.write(styleText('red', '✖ Please answer y or n\n'))
    }
  }

  /**
   * Shows a single-choice menu and resolves with the selected `value`.
   *
   * @param prompt - Heading shown above the options.
   * @param options - Choices; see {@link MenuOption}.
   * @param config - Cursor wrapping; see {@link MenuConfig}.
   * @returns The selected option value.
   * @throws {RlError} With code `'EMPTY_MENU'` when `options` is empty.
   */
  async menu(prompt: string, options: Array<MenuOption>, config: MenuConfig = {}): Promise<string> {
    if (options.length === 0) {
      throw new RlError('Menu must have at least one option', 'EMPTY_MENU')
    }

    const finalPrompt = await this.hooks.runBeforeRender(await this.hooks.runBeforeQuestion(prompt))

    const hasRawMode = typeof this.opts.input.setRawMode === 'function'

    if (!hasRawMode) {
      return this.fallbackMenu(finalPrompt, options)
    }

    return this.interactiveMenu(finalPrompt, options, config)
  }

  /**
   * Shows a multi-choice checklist and resolves with the selected `value`s.
   *
   * @param prompt - Heading shown above the options.
   * @param options - Choices with checked/disabled state; see {@link MultiselectOption}.
   * @param config - Defaults, min/max limits and shortcuts; see {@link MultiselectConfig}.
   * @returns The selected option values.
   * @throws {RlError} With code `'EMPTY_MENU'` when `options` is empty.
   */
  async multiselect(
    prompt: string,
    options: Array<MultiselectOption>,
    config: MultiselectConfig = {},
  ): Promise<Array<string>> {
    if (options.length === 0) {
      throw new RlError('Multiselect must have at least one option', 'EMPTY_MENU')
    }

    const finalPrompt = await this.hooks.runBeforeRender(await this.hooks.runBeforeQuestion(prompt))

    const hasRawMode = typeof this.opts.input.setRawMode === 'function'

    if (!hasRawMode) {
      return this.fallbackMultiselect(finalPrompt, options, config)
    }

    return this.interactiveMultiselect(finalPrompt, options, config)
  }

  /**
   * Asks for secret input, masking keystrokes with `*`.
   *
   * @param prompt - Question shown to the user.
   * @returns The typed value (unmasked).
   */
  async password(prompt: string): Promise<string> {
    const finalPrompt = await this.hooks.runBeforeRender(await this.hooks.runBeforeQuestion(prompt))

    const stdin = this.opts.input
    const stdout = this.opts.output

    return new Promise<string>((resolve, reject) => {
      const isRaw = typeof stdin.setRawMode === 'function'

      if (!isRaw) {
        this.question(finalPrompt).then(resolve).catch(reject)
        return
      }

      stdout.write(finalPrompt)
      stdout.write(HIDE_CURSOR)

      let value = ''
      const origRaw = stdin.isRaw

      const readlineListeners = stdin.listeners('data')
      stdin.removeAllListeners('data')

      stdin.setRawMode(true)
      stdin.resume()

      const keyBuffer = new KeyBuffer()
      const onData = (data: Uint8Array) => {
        const keys = keyBuffer.push(data)
        for (const key of keys) {
          this.hooks.runOnKeypress(key)

          if (key === KEY_CODES.ENTER) {
            cleanup()
            stdout.write('\n')
            resolve(value)
            return
          } else if (key === KEY_CODES.CTRL_C) {
            cleanup()
            stdout.write('\n')
            reject(new RlError('Cancelled', 'CANCELLED'))
            return
          } else if (key === KEY_CODES.BACKSPACE || key === '\b') {
            if (value.length > 0) {
              value = value.slice(0, -1)
              stdout.write('\b \b')
            }
          } else if (key.length === 1 && key.charCodeAt(0) >= 32) {
            value += key
            stdout.write('*')
          }
        }
      }

      const cleanup = () => {
        stdin.removeListener('data', onData)
        stdout.write(SHOW_CURSOR)
        if (typeof stdin.setRawMode === 'function') {
          stdin.setRawMode(origRaw ?? false)
        }
        stdin.pause()
        for (const listener of readlineListeners) {
          stdin.on('data', listener)
        }
        stdin.resume()
      }

      stdin.on('data', onData)
    })
  }

  /**
   * Start an animated loading spinner bound to this instance's output stream.
   *
   * @param options - Spinner configuration.
   * @returns A {@link SpinnerHandle} to control the animation.
   */
  loading(options: SpinnerOptions = {}): SpinnerHandle {
    return createSpinner({ ...options, stream: this.opts.output })
  }

  /**
   * Closes the readline interface and runs `onBeforeClose` hooks.
   *
   * @returns A promise resolving once closed.
   */
  async close(): Promise<void> {
    this.removeSigwinch()
    await this.hooks.runBeforeClose()
    this.rl?.close()
    this.rl = null
  }

  // ---------------------------------------------------------------------------
  // Internals
  // ---------------------------------------------------------------------------

  private getRl(): ReadlineInterface {
    if (!this.rl) {
      this.rl = createInterface({
        input: this.opts.input,
        output: this.opts.output,
        prompt: this.opts.prompt,
        historySize: this.opts.history ? this.opts.historySize : 0,
        tabSize: this.opts.tabSize,
      })
    }
    return this.rl
  }

  private question(query: string): Promise<string> {
    return new Promise((resolve, reject) => {
      const rl = this.getRl()
      rl.question(query, (answer: string) => {
        this.closeRl()
        resolve(answer)
      })
      rl.once('SIGINT', () => {
        this.closeRl()
        reject(new RlError('Cancelled', 'CANCELLED'))
      })
    })
  }

  private closeRl(): void {
    this.rl?.close()
    this.rl = null
  }

  private async write(output: string): Promise<void> {
    const rendered = await this.hooks.runBeforeRender(output)
    this.opts.output.write(rendered)
  }

  private onSigwinch(handler: () => void): void {
    this.removeSigwinch()
    this.onResize = handler
    process.on('SIGWINCH', handler)
  }

  private removeSigwinch(): void {
    if (this.onResize) {
      process.removeListener('SIGWINCH', this.onResize)
      this.onResize = null
    }
  }

  private async fallbackMenu(prompt: string, options: Array<MenuOption>): Promise<string> {
    const lines: Array<string> = [prompt]
    options.forEach((opt, i) => {
      lines.push(`  ${styleText('cyan', `${i + 1}.`)} ${opt.label}`)
    })
    lines.push('')
    this.opts.output.write(lines.join('\n') + '\n')

    for (;;) {
      const answer = (await this.question(styleText('gray', 'Enter number: '))).trim()
      if (!/^\d+$/.test(answer)) {
        this.opts.output.write(
          styleText('red', `✖ Please enter a number between 1 and ${options.length}\n`),
        )
        continue
      }
      const num = parseInt(answer, 10)
      if (num >= 1 && num <= options.length) {
        return options[num - 1].value
      }
      this.opts.output.write(
        styleText('red', `✖ Please enter a number between 1 and ${options.length}\n`),
      )
    }
  }

  private async fallbackMultiselect(
    prompt: string,
    options: Array<MultiselectOption>,
    config: MultiselectConfig,
  ): Promise<Array<string>> {
    const defaultChecked = config.defaultChecked ?? false
    const min = config.min ?? 0
    const max = config.max ?? Infinity
    const count = options.length
    const checked = options.map(opt => (opt.disabled ? false : (opt.checked ?? defaultChecked)))

    const renderList = () => {
      const lines: Array<string> = [prompt]
      options.forEach((opt, i) => {
        const mark = checked[i] ? styleText('green', '◼') : styleText('gray', '◻')
        const label = opt.disabled ? styleText('gray', opt.label) : opt.label
        const desc = opt.description ? styleText('gray', ` — ${opt.description}`) : ''
        lines.push(`  ${mark} ${styleText('cyan', `${i + 1}.`)} ${label}${desc}`)
      })
      lines.push('')
      this.opts.output.write(lines.join('\n') + '\n')
    }

    renderList()

    for (;;) {
      const answer = (
        await this.question(styleText('gray', 'Enter numbers to toggle (empty to confirm): '))
      ).trim()

      if (answer === '') {
        const selected = options.filter((_, i) => checked[i]).map(opt => opt.value)
        if (selected.length < min) {
          this.opts.output.write(
            styleText('red', `✖ Please select at least ${min} option${min !== 1 ? 's' : ''}\n`),
          )
          continue
        }
        if (selected.length > max) {
          this.opts.output.write(
            styleText('red', `✖ Please select at most ${max} option${max !== 1 ? 's' : ''}\n`),
          )
          continue
        }
        await this.hooks.runAfterAnswer(selected.join(', '), prompt)
        return selected
      }

      const nums = answer
        .split(/[\s,]+/)
        .map(n => parseInt(n, 10))
        .filter(n => Number.isFinite(n))
      let changed = false
      for (const n of nums) {
        if (n >= 1 && n <= count && !options[n - 1].disabled) {
          checked[n - 1] = !checked[n - 1]
          changed = true
        }
      }

      if (changed) {
        this.opts.output.write(`\x1B[${count + 2}A\x1B[J`)
        renderList()
      } else {
        this.opts.output.write(styleText('red', `✖ Enter a number between 1 and ${count}\n`))
      }
    }
  }

  private async interactiveMultiselect(
    prompt: string,
    options: Array<MultiselectOption>,
    config: MultiselectConfig,
  ): Promise<Array<string>> {
    const stdin = this.opts.input
    const stdout = this.opts.output
    this.closeRl()

    return new Promise<Array<string>>((resolve, reject) => {
      const defaultChecked = config.defaultChecked ?? false
      const min = config.min ?? 0
      const max = config.max ?? Infinity
      const wrap = config.wrap ?? true
      const shortcuts = config.shortcuts ?? []
      const checked = options.map(opt => (opt.disabled ? false : (opt.checked ?? defaultChecked)))
      const origRaw = stdin.isRaw
      const count = options.length
      let cursor = 0
      let renderedVisualLines = 0
      let settled = false

      stdout.write(HIDE_CURSOR)
      stdout.write(`${prompt}\n`)
      render()

      stdin.setRawMode(true)
      stdin.resume()

      this.onSigwinch(() => {
        if (renderedVisualLines > 0) {
          const up = renderedVisualLines - 1
          if (up > 0) stdout.write(`\x1B[${up}A`)
          stdout.write('\x1B[J')
        }
        render()
      })

      function selectedCount() {
        return checked.filter(Boolean).length
      }

      function render() {
        const columns = (stdout.columns as number) || 80

        const lines: Array<string> = []
        let lastGroup: string | null = null
        for (let i = 0; i < count; i++) {
          const opt = options[i]
          if (opt.group && opt.group !== lastGroup) {
            if (lastGroup !== null) lines.push('')
            lines.push(`  ${styleText('yellow', opt.group)}`)
            lastGroup = opt.group
          }
          const isSel = i === cursor
          const mark = checked[i] ? styleText('green', '◼') : styleText('gray', '◻')
          const pointer = isSel ? styleText('cyan', '❯') : ' '
          const label =
            opt.disabled ? styleText('gray', opt.label)
            : isSel ? styleText('cyan', opt.label)
            : opt.label
          const desc = opt.description ? styleText('gray', ` — ${opt.description}`) : ''
          const hint = opt.hint ? `  ${styleText('gray', opt.hint)}` : ''
          lines.push(` ${pointer} ${mark} ${label}${desc}${hint}`)
        }
        lines.push('')

        const hints: Array<string> = [
          `${styleText('white', '↑/↓')} move`,
          `${styleText('white', 'space')} toggle`,
          `${styleText('white', 'a')} all`,
        ]
        for (const shortcut of shortcuts) {
          hints.push(`${styleText('white', `[${shortcut.key}]`)} ${shortcut.label}`)
        }
        hints.push(`${styleText('white', 'enter')} confirm (${selectedCount()}/${count})`)
        lines.push(`  ${hints.join(' · ')}`)

        let newVisualLines = 0
        for (const line of lines) {
          newVisualLines += visualLines(line, columns)
        }

        if (renderedVisualLines > 0) {
          const up = renderedVisualLines - 1
          if (up > 0) stdout.write(`\x1B[${up}A`)
          stdout.write('\x1B[J')
        }

        for (let i = 0; i < lines.length; i++) {
          if (i > 0) stdout.write('\n')
          stdout.write('\r\x1B[K')
          stdout.write(lines[i])
        }

        renderedVisualLines = newVisualLines
      }

      const keyBuffer = new KeyBuffer()
      const onData = (data: Uint8Array) => {
        const keys = keyBuffer.push(data)
        for (const key of keys) {
          if (settled) return

          this.hooks.runOnKeypress(key)

          if (key === KEY_CODES.ENTER) {
            const selCount = selectedCount()
            if (selCount < min) {
              stdout.write(
                `\n${styleText('red', `✖ Please select at least ${min} option${min !== 1 ? 's' : ''}`)}\n`,
              )
              render()
              return
            }
            if (selCount > max) {
              stdout.write(
                `\n${styleText('red', `✖ Please select at most ${max} option${max !== 1 ? 's' : ''}`)}\n`,
              )
              render()
              return
            }
            const selected = options.filter((_, i) => checked[i]).map(opt => opt.value)
            settled = true
            cleanup()
            if (renderedVisualLines > 0) {
              const up = renderedVisualLines - 1
              if (up > 0) stdout.write(`\x1B[${up}A`)
              stdout.write('\x1B[J')
            }
            stdout.write('\r\x1B[K')
            stdout.write(` ${styleText('green', '❯')} ${selCount} selected\n`)
            this.hooks.runAfterAnswer(selected.join(', '), prompt)
            resolve(selected)
          } else if (key === KEY_CODES.CTRL_C) {
            settled = true
            cleanup()
            if (renderedVisualLines > 0) {
              const up = renderedVisualLines - 1
              if (up > 0) stdout.write(`\x1B[${up}A`)
              stdout.write('\x1B[J')
            }
            stdout.write('\r\x1B[K\n')
            reject(new RlError('Cancelled', 'CANCELLED'))
          } else if (key === ' ') {
            if (!options[cursor].disabled) {
              checked[cursor] = !checked[cursor]
            }
            render()
          } else if (key === 'a') {
            const allSelected = options.every((opt, i) => opt.disabled || checked[i])
            for (let i = 0; i < count; i++) {
              if (!options[i].disabled) checked[i] = !allSelected
            }
            render()
          } else {
            const shortcut = shortcuts.find(s => s.key === key)
            if (shortcut) {
              const result = shortcut.fn(options)
              for (let i = 0; i < count; i++) {
                checked[i] = options[i].disabled ? false : Boolean(result?.[i])
              }
              render()
            } else if (key === KEY_CODES.UP || key === 'k') {
              cursor = wrap ? (cursor - 1 + count) % count : Math.max(0, cursor - 1)
              render()
            } else if (key === KEY_CODES.DOWN || key === 'j') {
              cursor = wrap ? (cursor + 1) % count : Math.min(count - 1, cursor + 1)
              render()
            }
          }
        }
      }

      const cleanup = () => {
        this.removeSigwinch()
        stdin.removeListener('data', onData)
        stdout.write(SHOW_CURSOR)
        if (typeof stdin.pause === 'function') {
          stdin.pause()
        }
        if (typeof stdin.setRawMode === 'function') {
          stdin.setRawMode(origRaw ?? false)
        }
      }

      stdin.on('data', onData)
    })
  }

  private async interactiveMenu(
    prompt: string,
    options: Array<MenuOption>,
    config: MenuConfig = {},
  ): Promise<string> {
    const stdin = this.opts.input
    const stdout = this.opts.output
    this.closeRl()

    return new Promise<string>((resolve, reject) => {
      const wrap = config.wrap ?? true
      let selected = 0
      const origRaw = stdin.isRaw
      const count = options.length
      let renderedVisualLines = 0
      let settled = false

      stdout.write(HIDE_CURSOR)
      stdout.write(`${prompt}\n`)
      render()

      stdin.setRawMode(true)
      stdin.resume()

      this.onSigwinch(() => {
        if (renderedVisualLines > 0) {
          const up = renderedVisualLines - 1
          if (up > 0) stdout.write(`\x1B[${up}A`)
          stdout.write('\x1B[J')
        }
        render()
      })

      function render() {
        const columns = (stdout.columns as number) || 80

        const lines: Array<string> = []
        for (let i = 0; i < count; i++) {
          const opt = options[i]
          const isSel = i === selected
          const cursor = isSel ? styleText('cyan', '❯') : ' '
          const label = isSel ? styleText('cyan', opt.label) : opt.label
          const desc = opt.description ? styleText('gray', ` — ${opt.description}`) : ''
          lines.push(` ${cursor} ${label}${desc}`)
        }

        let newVisualLines = 0
        for (const line of lines) {
          newVisualLines += visualLines(line, columns)
        }

        if (renderedVisualLines > 0) {
          const up = renderedVisualLines - 1
          if (up > 0) stdout.write(`\x1B[${up}A`)
          stdout.write('\x1B[J')
        }

        for (let i = 0; i < lines.length; i++) {
          if (i > 0) stdout.write('\n')
          stdout.write('\r\x1B[K')
          stdout.write(lines[i])
        }

        renderedVisualLines = newVisualLines
      }

      const keyBuffer = new KeyBuffer()
      const onData = (data: Uint8Array) => {
        const keys = keyBuffer.push(data)
        for (const key of keys) {
          if (settled) return

          this.hooks.runOnKeypress(key)

          if (key === KEY_CODES.UP || key === 'k') {
            selected = wrap ? (selected - 1 + count) % count : Math.max(0, selected - 1)
            render()
          } else if (key === KEY_CODES.DOWN || key === 'j') {
            selected = wrap ? (selected + 1) % count : Math.min(count - 1, selected + 1)
            render()
          } else if (key === KEY_CODES.ENTER) {
            settled = true
            cleanup()
            if (renderedVisualLines > 0) {
              const up = renderedVisualLines - 1
              if (up > 0) stdout.write(`\x1B[${up}A`)
              stdout.write('\x1B[J')
            }
            stdout.write('\r\x1B[K')
            stdout.write(` ${styleText('cyan', '❯')} ${options[selected].label}\n`)
            this.hooks.runAfterAnswer(options[selected].value, prompt)
            resolve(options[selected].value)
          } else if (key === KEY_CODES.CTRL_C) {
            settled = true
            cleanup()
            if (renderedVisualLines > 0) {
              const up = renderedVisualLines - 1
              if (up > 0) stdout.write(`\x1B[${up}A`)
              stdout.write('\x1B[J')
            }
            stdout.write('\r\x1B[K\n')
            reject(new RlError('Cancelled', 'CANCELLED'))
          }
        }
      }

      const cleanup = () => {
        this.removeSigwinch()
        stdin.removeListener('data', onData)
        stdout.write(SHOW_CURSOR)
        if (typeof stdin.pause === 'function') {
          stdin.pause()
        }
        if (typeof stdin.setRawMode === 'function') {
          stdin.setRawMode(origRaw ?? false)
        }
      }

      stdin.on('data', onData)
    })
  }
}

export { Rl }
