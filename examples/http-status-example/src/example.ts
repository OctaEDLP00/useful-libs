import {
  HttpStatus,
  getReasonPhrase,
  isInformational,
  isSuccess,
  isRedirection,
  isClientError,
  isServerError,
} from '@useful-libs/http-status'

console.log('╔══════════════════════════════════════════╗')
console.log('║  @useful-libs/http-status - status codes ║')
console.log('╚══════════════════════════════════════════╝\n')

console.log('— named codes —')
console.log('  OK                  =>', HttpStatus.OK)
console.log('  Created             =>', HttpStatus.Created)
console.log('  NotFound            =>', HttpStatus.NotFound)
console.log('  ImATeapot           =>', HttpStatus.ImATeapot)
console.log('  InternalServerError =>', HttpStatus.InternalServerError, '\n')

console.log('— reason phrases —')
console.log('  200 =>', getReasonPhrase(200))
console.log('  404 =>', getReasonPhrase(404))
console.log('  418 =>', getReasonPhrase(418))
console.log('  999 =>', getReasonPhrase(999), '\n')

console.log('— class checks —')
console.log('  isInformational(103) =>', isInformational(103))
console.log('  isSuccess(201)       =>', isSuccess(201))
console.log('  isRedirection(301)   =>', isRedirection(301))
console.log('  isClientError(404)   =>', isClientError(404))
console.log('  isServerError(500)   =>', isServerError(500))
console.log('  isSuccess(404)       =>', isSuccess(404))
