import { describe, expect, it } from 'vitest'
import { execute, initialState } from './terminal'

const last = (state: ReturnType<typeof initialState>) => state.lines.at(-1)?.text

describe('terminal commands', () => {
  it('handles help, unknown and empty commands', () => {
    const state = initialState()
    expect(last(execute(state, ' HeLP '))).toContain('linkedin')
    expect(last(execute(state, 'missing'))).toContain('Command not found')
    expect(execute(state, '  ').lines).toEqual(state.lines)
  })

  it('reports an unconfigured LinkedIn profile', () => {
    expect(last(execute(initialState(), 'linkedin'))).toContain('not configured')
  })

  it('navigates the fictional filesystem and reports errors', () => {
    let state = execute(initialState(), 'cd /pond')
    expect(state.cwd).toBe('/pond')
    expect(last(execute(state, 'ls'))).not.toContain('.clue')
    expect(last(execute(state, 'ls -a'))).toContain('.clue')
    expect(last(execute(state, 'cat ../logs/system.txt'))).toContain('online')
    expect(last(execute(state, 'cd lily.txt'))).toContain('not a directory')
    expect(last(execute(state, 'cat /pond'))).toContain('is a directory')
    expect(last(execute(state, 'cat missing'))).toContain('not found')
    state = execute(state, 'cd ..')
    expect(state.cwd).toBe('/')
  })

  it('requires the puzzle password, hides submissions, and unlocks rain', () => {
    let state = execute(initialState(), 'frog-rain')
    expect(state.raining).toBe(false)
    state = execute(state, 'login lily-pad')
    expect(state.lines.some((line) => line.text.includes('lily-pad'))).toBe(false)
    state = execute(state, 'login')
    state = execute(state, 'wrong')
    expect(state.unlocked).toBe(false)
    state = execute(state, 'login')
    state = execute(state, 'lily-pad')
    expect(state.unlocked).toBe(true)
    expect(state.lines.some((line) => line.text.includes('lily-pad'))).toBe(false)
    state = execute(state, 'frog-rain')
    expect(state.raining).toBe(true)
    expect(state.achievements).toContain('Forecast: frogs')
  })

  it('deduplicates achievements and keeps discoveries across reset', () => {
    let state = execute(initialState(), 'ls')
    state = execute(state, 'ls')
    expect(state.achievements.filter((item) => item === 'Pond explorer')).toHaveLength(1)
    state = execute(state, 'login')
    state = execute(state, 'lily-pad')
    state = execute(state, 'exit')
    expect(state.unlocked).toBe(true)
    expect(state.achievements).toContain('Pond explorer')
    expect(state.lines.some((line) => line.text.includes('Welcome to froggOS'))).toBe(true)
    expect(execute(state, 'clear').lines).toEqual([])
  })
})
