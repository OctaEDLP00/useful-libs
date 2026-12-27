import { Logger, createPrefix, PREFIXES } from '@useful-libs/logger'

const logger = Logger.getInstance()

console.log('Available prefixes:', Object.keys(PREFIXES).join(', '))
logger._log(
  createPrefix('DEMO', ['blue', 'underline'], ['yellow', 'underline']),
  'created a custom prefix',
)

console.log()
console.log('--- Logging levels ---')
logger.info('This is an info message')
logger.warn('This is a warning message')
logger.error('This is an error message')
logger.log('This is a plain log message')
logger.debug('This is a debug message')

console.log()
console.log('--- Toggling logging ---')
logger.toggleLogging = false
logger.info('This should NOT appear (logging disabled)')
logger.toggleLogging = true
logger.info('This SHOULD appear (logging re-enabled)')

console.log()
console.log('--- Object and error logging ---')
logger.error('Something failed', { code: 500, path: '/api/users' })
logger.error(new Error('Database connection failed'))

console.log()
console.log('--- Group logging ---')
logger.group('Grouped messages')
logger.info('Inside a group')
logger.warn('Warning inside group')
logger.groupEnd()

console.log()
console.log('--- done ---')
