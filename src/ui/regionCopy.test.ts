import { describe, expect, it } from 'vitest'

import { shoulder } from '../domain/regions/shoulder'
import { fakeNeck } from '../test/fakeNeck'
import { nextStepsCopy } from './regionCopy'

describe('nextStepsCopy', () => {
  it('keeps the exact shoulder wording the app had before', () => {
    expect(nextStepsCopy(shoulder)).toBe(
      'Next: a 5-question safety screen, then 3 questions on how irritable it is. About 1 minute.',
    )
  })

  it("counts another region's own questions", () => {
    expect(nextStepsCopy(fakeNeck)).toBe(
      'Next: a 2-question safety screen, then 2 questions on how irritable it is. About 1 minute.',
    )
  })

  it('says "1 question", not "1 questions"', () => {
    const oneQuestion = {
      ...fakeNeck,
      irritabilityQuestions: fakeNeck.irritabilityQuestions.slice(0, 1),
    }
    expect(nextStepsCopy(oneQuestion)).toContain('then 1 question on')
  })
})
