import type { RlHook, KeypressData } from './types.js'
import { KEY_CODES } from './types.js'

/**
 * Manages the lifecycle hooks of an {@link Rl} instance.
 *
 * Hooks intercept the Rl lifecycle: prompts, answers, rendering, closing, and
 * key presses. Register hooks with {@link Hooks.use} and remove them by name
 * with {@link Hooks.removeHook}.
 */
export class Hooks {
  private hooks: Array<RlHook> = []

  /**
   * Register a hook. Safe to call multiple times with different names.
   *
   * @param hook - The hook to register.
   * @returns `this` for chaining.
   */
  use(hook: RlHook): this {
    this.hooks.push(hook)
    return this
  }

  /**
   * Remove a previously registered hook by its unique name.
   *
   * @param name - The unique name of the hook to remove.
   * @returns `true` if a hook was removed, `false` otherwise.
   */
  removeHook(name: string): boolean {
    const idx = this.hooks.findIndex(h => h.name === name)
    if (idx === -1) return false
    this.hooks.splice(idx, 1)
    return true
  }

  /**
   * Number of currently registered hooks.
   */
  get size(): number {
    return this.hooks.length
  }

  /**
   * Run every `onBeforeQuestion` hook. Hooks may transform the prompt.
   *
   * @param prompt - The original prompt.
   * @returns The prompt, possibly modified by hooks.
   */
  async runBeforeQuestion(prompt: string): Promise<string> {
    let p = prompt
    for (const hook of this.hooks) {
      if (hook.onBeforeQuestion) {
        const result = await hook.onBeforeQuestion(p)
        if (typeof result === 'string') p = result
      }
    }
    return p
  }

  /**
   * Run every `onAfterAnswer` hook.
   *
   * @param answer - The answer received from the user.
   * @param prompt - The prompt that produced the answer.
   */
  async runAfterAnswer(answer: string, prompt: string): Promise<void> {
    for (const hook of this.hooks) {
      if (hook.onAfterAnswer) {
        await hook.onAfterAnswer(answer, prompt)
      }
    }
  }

  /**
   * Run every `onBeforeRender` hook. Hooks may transform the output string.
   *
   * @param output - The output to be written.
   * @returns The output, possibly modified by hooks.
   */
  async runBeforeRender(output: string): Promise<string> {
    let o = output
    for (const hook of this.hooks) {
      if (hook.onBeforeRender) {
        const result = await hook.onBeforeRender(o)
        if (typeof result === 'string') o = result
      }
    }
    return o
  }

  /**
   * Run every `onBeforeClose` hook.
   */
  async runBeforeClose(): Promise<void> {
    for (const hook of this.hooks) {
      if (hook.onBeforeClose) {
        await hook.onBeforeClose()
      }
    }
  }

  /**
   * Parse a raw key sequence and dispatch it to every `onKeypress` hook.
   *
   * @param key - The raw key sequence emitted by the input stream.
   */
  runOnKeypress(key: string): void {
    const kp: KeypressData = {
      sequence: key,
      name: '',
      ctrl: false,
      meta: false,
      shift: false,
    }

    if (key === KEY_CODES.CTRL_C) {
      kp.name = 'c'
      kp.ctrl = true
    } else if (key === KEY_CODES.UP) {
      kp.name = 'up'
    } else if (key === KEY_CODES.DOWN) {
      kp.name = 'down'
    } else if (key === KEY_CODES.ENTER) {
      kp.name = 'return'
    } else if (key === KEY_CODES.BACKSPACE) {
      kp.name = 'backspace'
    } else if (key.length === 1) {
      kp.name = key
    }

    for (const hook of this.hooks) {
      if (hook.onKeypress) {
        hook.onKeypress(kp, '')
      }
    }
  }
}
