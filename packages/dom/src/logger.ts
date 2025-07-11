import { styleText } from 'node:util'

class Logger {
  private static instance: Logger | null = null
  private enableLogging = true

  public logPrefix = `${styleText('blueBright', '[')}
    ${styleText('blue', 'LOG')}
    ${styleText('blueBright', ']')}`
  public debugPrefix = `${styleText('cyanBright', '[')}
    ${styleText('cyan', 'DEBUG')}
    ${styleText('cyanBright', ']')}`
  public warnPrefix = `${styleText('yellowBright', '[')}
    ${styleText('yellow', 'WARN')}
    ${styleText('yellowBright', ']')}`
  public errorPrefix = `${styleText('redBright', '[')}
    ${styleText('red', 'ERROR')}
    ${styleText('redBright', ']')}`
  public infoPrefix = `${styleText('green', '[')}
    ${styleText('greenBright', 'INFO')}
    ${styleText('green', ']')}`
  public tracePrefix = `${styleText('gray', '[')}
    ${styleText('grey', 'TRACE')}
    ${styleText('gray', ']')}`
  public clearPrefix = `${styleText('gray', '[')}
    ${styleText('grey', 'CLEAR')}
    ${styleText('gray', ']')}`
  public countPrefix = `${styleText('gray', '[')}
    ${styleText('grey', 'COUNT')}
    ${styleText('gray', ']')}`
  public countResetPrefix = `${styleText('gray', '[')}
    ${styleText('grey', 'COUNT_RESET')}
    ${styleText('gray', ']')}`
  public groupPrefix = `${styleText('gray', '[')}
    ${styleText('grey', 'GROUP')}
    ${styleText('gray', ']')}`
  public groupEndPrefix = `${styleText('gray', '[')}
    ${styleText('grey', 'GROUP_END')}
    ${styleText('gray', ']')}`
  public timePrefix = `${styleText('gray', '[')}
    ${styleText('grey', 'TIME')}
    ${styleText('gray', ']')}`
  public timeEndPrefix = `${styleText('gray', '[')}
    ${styleText('grey', 'TIME_END')}
    ${styleText('gray', ']')}`
  public timeLogPrefix = `${styleText('gray', '[')}
    ${styleText('grey', 'TIME_LOG')}
    ${styleText('gray', ']')}`
  public timeStampPrefix = `${styleText('gray', '[')}
    ${styleText('grey', 'TIME_STAMP')}
    ${styleText('gray', ']')}`
  public profilePrefix = `${styleText('gray', '[')}
    ${styleText('grey', 'PROFILE')}
    ${styleText('gray', ']')}`
  public profileEndPrefix = `${styleText('gray', '[')}
    ${styleText('grey', 'PROFILE_END')}
    ${styleText('gray', ']')}`
  public dirPrefix = `${styleText('gray', '[')}
    ${styleText('grey', 'DIR')}
    ${styleText('gray', ']')}`

  private constructor() {}

  public static getInstance(): Logger {
    if (!Logger.instance) {
      Logger.instance = new Logger()
    }
    return Logger.instance
  }

  public log(...args: Array<unknown>) {
    this.printMessage('log', this.logPrefix, args)
  }

  public _log(prefix?: string, ...args: Array<unknown>) {
    this.printMessage('log', prefix ?? this.logPrefix, args)
  }

  public warn(...args: Array<unknown>) {
    this.printMessage('warn', this.warnPrefix, args)
  }

  public _warn(prefix?: string, ...args: Array<unknown>) {
    this.printMessage('warn', prefix ?? this.warnPrefix, args)
  }

  public error(...args: Array<unknown>) {
    this.printMessage('error', this.errorPrefix, args)
  }

  public _error(prefix?: string, ...args: Array<unknown>) {
    this.printMessage('error', prefix ?? this.errorPrefix, args)
  }

  public debug(...args: Array<unknown>) {
    this.printMessage('debug', this.debugPrefix, args)
  }

  public _debug(prefix?: string, ...args: Array<unknown>) {
    this.printMessage('debug', prefix ?? this.debugPrefix, args)
  }

  public info(...args: Array<unknown>) {
    this.printMessage('info', this.infoPrefix, args)
  }

  public _info(prefix?: string, ...args: Array<unknown>) {
    this.printMessage('info', prefix ?? this.infoPrefix, args)
  }

  public trace(...args: Array<unknown>) {
    this.printMessage('trace', this.tracePrefix, args)
  }

  public _trace(prefix?: string, ...args: Array<unknown>) {
    this.printMessage('trace', prefix ?? this.tracePrefix, args)
  }

  public clear(...args: Array<unknown>) {
    this.printMessage('clear', this.clearPrefix, args)
  }

  public _clear(prefix?: string, ...args: Array<unknown>) {
    this.printMessage('clear', prefix ?? this.clearPrefix, args)
  }

  public count(...args: Array<unknown>) {
    this.printMessage('count', this.countPrefix, args)
  }

  public _count(prefix?: string, ...args: Array<unknown>) {
    this.printMessage('count', prefix ?? this.countPrefix, args)
  }

  public countReset(...args: Array<unknown>) {
    this.printMessage('countReset', this.countResetPrefix, args)
  }

  public _countReset(prefix?: string, ...args: Array<unknown>) {
    this.printMessage('countReset', prefix ?? this.countResetPrefix, args)
  }

  public group(...args: Array<unknown>) {
    this.printMessage('group', this.countPrefix, args)
  }

  public _group(prefix?: string, ...args: Array<unknown>) {
    this.printMessage('group', prefix ?? this.countPrefix, args)
  }

  public groupEnd(...args: Array<unknown>) {
    this.printMessage('groupEnd', this.groupEndPrefix, args)
  }

  public _groupEnd(prefix?: string, ...args: Array<unknown>) {
    this.printMessage('groupEnd', prefix ?? this.groupEndPrefix, args)
  }

  public time(...args: Array<unknown>) {
    this.printMessage('time', this.timePrefix, args)
  }

  public _time(prefix?: string, ...args: Array<unknown>) {
    this.printMessage('time', prefix ?? this.timePrefix, args)
  }

  public timeEnd(...args: Array<unknown>) {
    this.printMessage('timeEnd', this.timeEndPrefix, args)
  }

  public _timeEnd(prefix?: string, ...args: Array<unknown>) {
    this.printMessage('timeEnd', prefix ?? this.timeEndPrefix, args)
  }

  public timeLog(...args: Array<unknown>) {
    this.printMessage('timeLog', this.timeLogPrefix, args)
  }

  public _timeLog(prefix?: string, ...args: Array<unknown>) {
    this.printMessage('timeLog', prefix ?? this.timeLogPrefix, args)
  }

  public timeStamp(...args: Array<unknown>) {
    this.printMessage('timeStamp', this.timeStampPrefix, args)
  }

  public _timeStamp(prefix?: string, ...args: Array<unknown>) {
    this.printMessage('timeStamp', prefix ?? this.timeStampPrefix, args)
  }

  public profile(...args: Array<unknown>) {
    this.printMessage('profile', this.profilePrefix, args)
  }

  public _profile(prefix?: string, ...args: Array<unknown>) {
    this.printMessage('profile', prefix ?? this.profilePrefix, args)
  }

  public profileEnd(...args: Array<unknown>) {
    this.printMessage('profileEnd', this.profileEndPrefix, args)
  }

  public _profileEnd(prefix?: string, ...args: Array<unknown>) {
    this.printMessage('profileEnd', prefix ?? this.profileEndPrefix, args)
  }

  public dir(...args: Array<unknown>) {
    this.printMessage('dir', this.dirPrefix, args)
  }

  public _dir(prefix?: string, ...args: Array<unknown>) {
    this.printMessage('dir', prefix ?? this.dirPrefix, args)
  }

  public set toggleLogging(enable: boolean) {
    this.enableLogging = enable
  }

  private printMessage(
    method: keyof Console,
    prefix: `[${string}]` | string,
    args: Array<unknown>
  ): void {
    if (this.enableLogging) {
      const consoleMethod =
        (console[method] as (...args: Array<unknown>) => void) ?? console.log
      consoleMethod(prefix, ...args)
    }
  }
}

export { Logger }
export default Logger
