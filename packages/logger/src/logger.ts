import { styleText } from 'node:util'

function createPrefix(
  label: string,
  color: Parameters<typeof styleText>[0],
  bracketColor: Parameters<typeof styleText>[0] = color,
): string {
  return `${styleText(bracketColor, '[')}${styleText(color, label)}${styleText(bracketColor, ']')}`
}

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

class Logger {
  private static instance: Logger | null = null
  private enableLogging = true

  private constructor() {}

  public static getInstance(): Logger {
    if (!Logger.instance) {
      Logger.instance = new Logger()
    }
    return Logger.instance
  }

  public log(...args: Array<unknown>) {
    this.printMessage('log', 'log', args)
  }

  public _log(prefix?: keyof typeof PREFIXES, ...args: Array<unknown>) {
    this.printMessage('log', prefix, args)
  }

  public warn(...args: Array<unknown>) {
    this.printMessage('warn', 'warn', args)
  }

  public _warn(prefix?: keyof typeof PREFIXES, ...args: Array<unknown>) {
    this.printMessage('warn', prefix, args)
  }

  public error(...args: Array<unknown>) {
    this.printMessage('error', 'error', args)
  }

  public _error(prefix?: keyof typeof PREFIXES, ...args: Array<unknown>) {
    this.printMessage('error', prefix, args)
  }

  public debug(...args: Array<unknown>) {
    this.printMessage('debug', 'debug', args)
  }

  public _debug(prefix?: keyof typeof PREFIXES, ...args: Array<unknown>) {
    this.printMessage('debug', prefix, args)
  }

  public info(...args: Array<unknown>) {
    this.printMessage('info', 'info', args)
  }

  public _info(prefix?: keyof typeof PREFIXES, ...args: Array<unknown>) {
    this.printMessage('info', prefix, args)
  }

  public trace(...args: Array<unknown>) {
    this.printMessage('trace', 'trace', args)
  }

  public _trace(prefix?: keyof typeof PREFIXES, ...args: Array<unknown>) {
    this.printMessage('trace', prefix, args)
  }

  public clear(...args: Array<unknown>) {
    this.printMessage('clear', 'clear', args)
  }

  public _clear(prefix?: keyof typeof PREFIXES, ...args: Array<unknown>) {
    this.printMessage('clear', prefix, args)
  }

  public count(...args: Array<unknown>) {
    this.printMessage('count', 'count', args)
  }

  public _count(prefix?: keyof typeof PREFIXES, ...args: Array<unknown>) {
    this.printMessage('count', prefix, args)
  }

  public countReset(...args: Array<unknown>) {
    this.printMessage('countReset', 'countReset', args)
  }

  public _countReset(prefix?: keyof typeof PREFIXES, ...args: Array<unknown>) {
    this.printMessage('countReset', prefix, args)
  }

  public group(...args: Array<unknown>) {
    this.printMessage('group', 'group', args)
  }

  public _group(prefix?: keyof typeof PREFIXES, ...args: Array<unknown>) {
    this.printMessage('group', prefix, args)
  }

  public groupEnd(...args: Array<unknown>) {
    this.printMessage('groupEnd', 'groupEnd', args)
  }

  public _groupEnd(prefix?: keyof typeof PREFIXES, ...args: Array<unknown>) {
    this.printMessage('groupEnd', prefix, args)
  }

  public time(...args: Array<unknown>) {
    this.printMessage('time', 'time', args)
  }

  public _time(prefix?: keyof typeof PREFIXES, ...args: Array<unknown>) {
    this.printMessage('time', prefix, args)
  }

  public timeEnd(...args: Array<unknown>) {
    this.printMessage('timeEnd', 'timeEnd', args)
  }

  public _timeEnd(prefix?: keyof typeof PREFIXES, ...args: Array<unknown>) {
    this.printMessage('timeEnd', prefix, args)
  }

  public timeLog(...args: Array<unknown>) {
    this.printMessage('timeLog', 'timeLog', args)
  }

  public _timeLog(prefix?: keyof typeof PREFIXES, ...args: Array<unknown>) {
    this.printMessage('timeLog', prefix, args)
  }

  public timeStamp(...args: Array<unknown>) {
    this.printMessage('timeStamp', 'timeStamp', args)
  }

  public _timeStamp(prefix?: keyof typeof PREFIXES, ...args: Array<unknown>) {
    this.printMessage('timeStamp', prefix, args)
  }

  public profile(...args: Array<unknown>) {
    this.printMessage('profile', 'profile', args)
  }

  public _profile(prefix?: keyof typeof PREFIXES, ...args: Array<unknown>) {
    this.printMessage('profile', prefix, args)
  }

  public profileEnd(...args: Array<unknown>) {
    this.printMessage('profileEnd', 'profileEnd', args)
  }

  public _profileEnd(prefix?: keyof typeof PREFIXES, ...args: Array<unknown>) {
    this.printMessage('profileEnd', prefix, args)
  }

  public dir(...args: Array<unknown>) {
    this.printMessage('dir', 'dir', args)
  }

  public _dir(prefix: keyof typeof PREFIXES, ...args: Array<unknown>) {
    this.printMessage('dir', prefix, args)
  }

  public set toggleLogging(enable: boolean) {
    this.enableLogging = enable
  }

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
