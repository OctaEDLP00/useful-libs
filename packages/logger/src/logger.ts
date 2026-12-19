import { styleText } from 'node:util'

export type Argument<
  F extends (...args: Array<never>) => unknown,
  N extends number,
> = Parameters<F>[N]

/**
 * Creates a styled prefix string for log messages.
 * @param label - Prefix label text (e.g. `'LOG'`).
 * @param color - `node:util` style color for the label.
 * @param bracketColor - Color for the surrounding brackets. Defaults to `color`.
 * @returns The styled `[LABEL]` prefix string.
 */
function createPrefix(
  label: string,
  color: Argument<typeof styleText, 0>,
  bracketColor: Argument<typeof styleText, 0> = color,
): string {
  return `${styleText(bracketColor, '[')}${styleText(color, label)}${styleText(bracketColor, ']')}`
}

/** Predefined log level prefixes with styles, keyed by console method name. */
const PREFIXES = {
  log: createPrefix('LOG', 'blue'),
  debug: createPrefix('DEBUG', 'cyan'),
  info: createPrefix('INFO', 'greenBright'),
  warn: createPrefix('WARN', 'yellow'),
  error: createPrefix('ERROR', 'red'),
  trace: createPrefix('TRACE', 'gray'),
  clear: createPrefix('CLEAR', 'gray'),
  count: createPrefix('COUNT', 'gray'),
  countReset: createPrefix('COUNT_RESET', 'gray'),
  group: createPrefix('GROUP', 'gray'),
  groupEnd: createPrefix('GROUP_END', 'gray'),
  time: createPrefix('TIME', 'gray'),
  timeEnd: createPrefix('TIME_END', 'gray'),
  timeLog: createPrefix('TIME_LOG', 'gray'),
  timeStamp: createPrefix('TIME_STAMP', 'gray'),
  profile: createPrefix('PROFILE', 'gray'),
  profileEnd: createPrefix('PROFILE_END', 'gray'),
  dir: createPrefix('DIR', 'gray'),
} as const

/**
 * Singleton logger with styled console output and toggle support.
 * Access via {@link Logger.getInstance}.
 */
class Logger {
  private static instance: Logger | null = null
  private enableLogging = true

  private constructor() {}

  /**
   * Returns the shared logger instance.
   * @returns The singleton {@link Logger} instance.
   */
  public static getInstance(): Logger {
    if (!Logger.instance) {
      Logger.instance = new Logger()
    }
    return Logger.instance
  }

  /**
   * Logs a message at the log level.
   * @param args - Values to log.
   */
  public log(...args: Array<unknown>) {
    this.printMessage('log', 'log', args)
  }

  /**
   * Logs a message at the log level with a custom prefix.
   * @param prefix - Optional {@link PREFIXES} key to display. Defaults to `'log'`.
   * @param args - Values to log.
   */
  public _log(prefix?: keyof typeof PREFIXES, ...args: Array<unknown>) {
    this.printMessage('log', prefix, args)
  }

  /**
   * Logs a message at the warn level.
   * @param args - Values to log.
   */
  public warn(...args: Array<unknown>) {
    this.printMessage('warn', 'warn', args)
  }

  /**
   * Logs a message at the warn level with a custom prefix.
   * @param prefix - Optional {@link PREFIXES} key to display.
   * @param args - Values to log.
   */
  public _warn(prefix?: keyof typeof PREFIXES, ...args: Array<unknown>) {
    this.printMessage('warn', prefix, args)
  }

  /**
   * Logs a message at the error level.
   * @param args - Values to log.
   */
  public error(...args: Array<unknown>) {
    this.printMessage('error', 'error', args)
  }

  /**
   * Logs a message at the error level with a custom prefix.
   * @param prefix - Optional {@link PREFIXES} key to display.
   * @param args - Values to log.
   */
  public _error(prefix?: keyof typeof PREFIXES, ...args: Array<unknown>) {
    this.printMessage('error', prefix, args)
  }

  /**
   * Logs a message at the debug level.
   * @param args - Values to log.
   */
  public debug(...args: Array<unknown>) {
    this.printMessage('debug', 'debug', args)
  }

  /**
   * Logs a message at the debug level with a custom prefix.
   * @param prefix - Optional {@link PREFIXES} key to display.
   * @param args - Values to log.
   */
  public _debug(prefix?: keyof typeof PREFIXES, ...args: Array<unknown>) {
    this.printMessage('debug', prefix, args)
  }

  /**
   * Logs a message at the info level.
   * @param args - Values to log.
   */
  public info(...args: Array<unknown>) {
    this.printMessage('info', 'info', args)
  }

  /**
   * Logs a message at the info level with a custom prefix.
   * @param prefix - Optional {@link PREFIXES} key to display.
   * @param args - Values to log.
   */
  public _info(prefix?: keyof typeof PREFIXES, ...args: Array<unknown>) {
    this.printMessage('info', prefix, args)
  }

  /**
   * Logs a message at the trace level.
   * @param args - Values to log.
   */
  public trace(...args: Array<unknown>) {
    this.printMessage('trace', 'trace', args)
  }

  /**
   * Logs a message at the trace level with a custom prefix.
   * @param prefix - Optional {@link PREFIXES} key to display.
   * @param args - Values to log.
   */
  public _trace(prefix?: keyof typeof PREFIXES, ...args: Array<unknown>) {
    this.printMessage('trace', prefix, args)
  }

  /**
   * Clears the console with a styled prefix.
   * @param args - Values to log.
   */
  public clear(...args: Array<unknown>) {
    this.printMessage('clear', 'clear', args)
  }

  /**
   * Clears the console with a custom prefix.
   * @param prefix - Optional {@link PREFIXES} key to display.
   * @param args - Values to log.
   */
  public _clear(prefix?: keyof typeof PREFIXES, ...args: Array<unknown>) {
    this.printMessage('clear', prefix, args)
  }

  /**
   * Logs a count label.
   * @param args - Values to log.
   */
  public count(...args: Array<unknown>) {
    this.printMessage('count', 'count', args)
  }

  /**
   * Logs a count label with a custom prefix.
   * @param prefix - Optional {@link PREFIXES} key to display.
   * @param args - Values to log.
   */
  public _count(prefix?: keyof typeof PREFIXES, ...args: Array<unknown>) {
    this.printMessage('count', prefix, args)
  }

  /**
   * Logs a count-reset label.
   * @param args - Values to log.
   */
  public countReset(...args: Array<unknown>) {
    this.printMessage('countReset', 'countReset', args)
  }

  /**
   * Logs a count-reset label with a custom prefix.
   * @param prefix - Optional {@link PREFIXES} key to display.
   * @param args - Values to log.
   */
  public _countReset(prefix?: keyof typeof PREFIXES, ...args: Array<unknown>) {
    this.printMessage('countReset', prefix, args)
  }

  /**
   * Starts a console group.
   * @param args - Values to log.
   */
  public group(...args: Array<unknown>) {
    this.printMessage('group', 'group', args)
  }

  /**
   * Starts a console group with a custom prefix.
   * @param prefix - Optional {@link PREFIXES} key to display.
   * @param args - Values to log.
   */
  public _group(prefix?: keyof typeof PREFIXES, ...args: Array<unknown>) {
    this.printMessage('group', prefix, args)
  }

  /**
   * Ends the current console group.
   * @param args - Values to log.
   */
  public groupEnd(...args: Array<unknown>) {
    this.printMessage('groupEnd', 'groupEnd', args)
  }

  /**
   * Ends the current console group with a custom prefix.
   * @param prefix - Optional {@link PREFIXES} key to display.
   * @param args - Values to log.
   */
  public _groupEnd(prefix?: keyof typeof PREFIXES, ...args: Array<unknown>) {
    this.printMessage('groupEnd', prefix, args)
  }

  /**
   * Starts a console timer.
   * @param args - Values to log.
   */
  public time(...args: Array<unknown>) {
    this.printMessage('time', 'time', args)
  }

  /**
   * Starts a console timer with a custom prefix.
   * @param prefix - Optional {@link PREFIXES} key to display.
   * @param args - Values to log.
   */
  public _time(prefix?: keyof typeof PREFIXES, ...args: Array<unknown>) {
    this.printMessage('time', prefix, args)
  }

  /**
   * Stops a console timer.
   * @param args - Values to log.
   */
  public timeEnd(...args: Array<unknown>) {
    this.printMessage('timeEnd', 'timeEnd', args)
  }

  /**
   * Stops a console timer with a custom prefix.
   * @param prefix - Optional {@link PREFIXES} key to display.
   * @param args - Values to log.
   */
  public _timeEnd(prefix?: keyof typeof PREFIXES, ...args: Array<unknown>) {
    this.printMessage('timeEnd', prefix, args)
  }

  /**
   * Logs an intermediate timer value.
   * @param args - Values to log.
   */
  public timeLog(...args: Array<unknown>) {
    this.printMessage('timeLog', 'timeLog', args)
  }

  /**
   * Logs an intermediate timer value with a custom prefix.
   * @param prefix - Optional {@link PREFIXES} key to display.
   * @param args - Values to log.
   */
  public _timeLog(prefix?: keyof typeof PREFIXES, ...args: Array<unknown>) {
    this.printMessage('timeLog', prefix, args)
  }

  /**
   * Logs a timestamp marker.
   * @param args - Values to log.
   */
  public timeStamp(...args: Array<unknown>) {
    this.printMessage('timeStamp', 'timeStamp', args)
  }

  /**
   * Logs a timestamp marker with a custom prefix.
   * @param prefix - Optional {@link PREFIXES} key to display.
   * @param args - Values to log.
   */
  public _timeStamp(prefix?: keyof typeof PREFIXES, ...args: Array<unknown>) {
    this.printMessage('timeStamp', prefix, args)
  }

  /**
   * Starts console profiling.
   * @param args - Values to log.
   */
  public profile(...args: Array<unknown>) {
    this.printMessage('profile' as keyof Console, 'profile', args)
  }

  /**
   * Starts console profiling with a custom prefix.
   * @param prefix - Optional {@link PREFIXES} key to display.
   * @param args - Values to log.
   */
  public _profile(prefix?: keyof typeof PREFIXES, ...args: Array<unknown>) {
    this.printMessage('profile' as keyof Console, prefix, args)
  }

  /**
   * Stops console profiling.
   * @param args - Values to log.
   */
  public profileEnd(...args: Array<unknown>) {
    this.printMessage('profileEnd' as keyof Console, 'profileEnd', args)
  }

  /**
   * Stops console profiling with a custom prefix.
   * @param prefix - Optional {@link PREFIXES} key to display.
   * @param args - Values to log.
   */
  public _profileEnd(prefix?: keyof typeof PREFIXES, ...args: Array<unknown>) {
    this.printMessage('profileEnd' as keyof Console, prefix, args)
  }

  /**
   * Inspects a value with `console.dir`.
   * @param args - Values to log.
   */
  public dir(...args: Array<unknown>) {
    this.printMessage('dir', 'dir', args)
  }

  /**
   * Inspects a value with `console.dir` and a custom prefix.
   * @param prefix - {@link PREFIXES} key to display.
   * @param args - Values to log.
   */
  public _dir(prefix: keyof typeof PREFIXES, ...args: Array<unknown>) {
    this.printMessage('dir', prefix, args)
  }

  /**
   * Enables or disables logging.
   * @param enable - `true` to enable output, `false` to suppress it.
   */
  set toggleLogging(enable: boolean) {
    this.enableLogging = enable
  }

  /**
   * Enables logging output. When enabled, log messages will be printed to the console.
   * When disabled, log messages will be suppressed.
   * Use the `off()` method to disable logging.
   */
  public on() {
    this.enableLogging = true
  }

  /**
   * Disables logging output. When disabled, log messages will be suppressed and not printed to the console.
   * Use the `on()` method to re-enable logging.
   */
  public off() {
    this.enableLogging = false
  }

  /** Internal method to print a formatted message to the console. */
  private printMessage(
    method: keyof Console,
    prefix: keyof typeof PREFIXES | undefined,
    args: Array<unknown>,
  ): void {
    if (!this.enableLogging) return
    const fn = (console[method] as (...args: Array<unknown>) => void) ?? console.log
    fn(PREFIXES[prefix ?? 'log'], ...args)
  }
}

export { Logger, createPrefix, PREFIXES }
export default { Logger, createPrefix, PREFIXES }
