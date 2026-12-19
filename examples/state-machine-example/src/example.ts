import { createMachine } from '@useful-libs/state-machine'

console.log('╔════════════════════════════════════════╗')
console.log('║   @useful-libs/state-machine            ║')
console.log('╚════════════════════════════════════════╝\n')

const machine = createMachine({
  initial: 'idle',
  states: {
    idle: { on: { START: 'loading' } },
    loading: { on: { SUCCESS: 'success', ERROR: 'error' } },
    success: { on: { RESET: 'idle' } },
    error: { on: { RETRY: 'loading', RESET: 'idle' } },
  },
})

console.log('— Happy path —')
console.log('  initial                          =>', machine.state)
console.log('  send("START")                    =>', machine.send('START'), '→', machine.state)
console.log('  send("SUCCESS")                  =>', machine.send('SUCCESS'), '→', machine.state)

console.log('\n— Invalid events —')
console.log('  send("START") in success         =>', machine.send('START'), '→', machine.state)

console.log('\n— Reset & retry —')
console.log('  send("RESET")                    =>', machine.send('RESET'), '→', machine.state)
machine.send('START')
machine.send('ERROR')
console.log('  after ERROR                      =>', machine.state)
console.log('  send("RETRY")                    =>', machine.send('RETRY'), '→', machine.state)
machine.reset()
console.log('  reset()                          =>', machine.state)

console.log('\n— Invalid configuration —')
try {
  createMachine({
    initial: 'idle',
    // @ts-expect-error — the transition target is not a declared state.
    states: { idle: { on: { GO: 'missing' } } },
  })
  console.log('  target "missing"                 => no error')
} catch (error) {
  console.log(
    '  target "missing"                 =>',
    (error as Error).name + ':',
    (error as Error).message,
  )
}
