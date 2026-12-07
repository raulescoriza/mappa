import { describe, expect, it } from 'vitest'

import { shoulder } from '../domain/regions/shoulder'
import { fakeNeck } from '../test/fakeNeck'
import { nextStepsFacts } from './regionCopy'

describe('nextStepsFacts', () => {
  it('names the shoulder question counts', () => {
    expect(nextStepsFacts(shoulder)).toEqual([
      '5 safety questions',
      '3 on irritability',
      '~1 min',
    ])
  })

  it("counts another region's own questions", () => {
    expect(nextStepsFacts(fakeNeck).slice(0, 2)).toEqual([
      '2 safety questions',
      '2 on irritability',
    ])
  })

  it('says "1 safety question", not "1 safety questions"', () => {
    const oneQuestion = { ...fakeNeck, redFlags: fakeNeck.redFlags.slice(0, 1) }
    expect(nextStepsFacts(oneQuestion)[0]).toBe('1 safety question')
  })
})
