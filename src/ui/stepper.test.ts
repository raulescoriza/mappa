import { describe, expect, it } from 'vitest'

import { isLastQuestion, openingIndex } from './stepper'

describe('openingIndex', () => {
  const ids = ['a', 'b', 'c']

  it('a new step opens at the first question', () => {
    expect(openingIndex(ids, () => false)).toBe(0)
  })

  it('opens at the first question still without an answer', () => {
    expect(openingIndex(ids, (id) => id === 'a')).toBe(1)
  })

  it('coming back to a finished step opens at its last question', () => {
    expect(openingIndex(ids, () => true)).toBe(2)
  })

  it('a step with no questions opens at 0', () => {
    expect(openingIndex([], () => false)).toBe(0)
  })
})

describe('isLastQuestion', () => {
  it('is true only on the last index', () => {
    expect(isLastQuestion(1, 3)).toBe(false)
    expect(isLastQuestion(2, 3)).toBe(true)
  })
})
