import { describe, it, expect } from 'vitest'
import { createMachine } from '../index.js'

function loader() {
  return createMachine({
    initial: 'idle',
    states: {
      idle: { on: { START: 'loading' } },
      loading: { on: { SUCCESS: 'success', ERROR: 'error' } },
      success: {},
      error: {},
    },
  })
}

describe('createMachine', () => {
  it('should start at the initial state', () => {
    expect(loader().state).toBe('idle')
  })

  it('should transition on known events', () => {
    const m = loader()
    expect(m.send('START')).toBe(true)
    expect(m.state).toBe('loading')
    expect(m.send('SUCCESS')).toBe(true)
    expect(m.state).toBe('success')
  })

  it('should ignore unknown events without changing state', () => {
    const m = loader()
    expect(m.send('START')).toBe(true)
    expect(m.send('START')).toBe(false)
    expect(m.state).toBe('loading')
    expect(m.send('NOPE' as never)).toBe(false)
    expect(m.state).toBe('loading')
  })

  it('should stay put in terminal states', () => {
    const m = loader()
    m.send('START')
    m.send('ERROR')
    expect(m.state).toBe('error')
    expect(m.send('SUCCESS')).toBe(false)
    expect(m.state).toBe('error')
  })

  it('should reset to the initial state', () => {
    const m = loader()
    m.send('START')
    m.reset()
    expect(m.state).toBe('idle')
    expect(m.send('START')).toBe(true)
  })

  it('should support tiny toggle machines', () => {
    const m = createMachine({
      initial: 'off',
      states: { off: { on: { TOGGLE: 'on' } }, on: { on: { TOGGLE: 'off' } } },
    })
    m.send('TOGGLE')
    expect(m.state).toBe('on')
    m.send('TOGGLE')
    expect(m.state).toBe('off')
  })

  it('should reject unknown initial states', () => {
    expect(() => createMachine({ initial: 'nope', states: { idle: {} } })).toThrow(
      'Unknown initial state',
    )
  })

  it('should reject unknown transition targets', () => {
    expect(() =>
      createMachine({ initial: 'idle', states: { idle: { on: { GO: 'lost' } } } }),
    ).toThrow('Unknown target state')
  })
})
