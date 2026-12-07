import { describe, expect, it } from 'vitest'

import { shoulder } from '../domain/regions/shoulder'
import { fakeNeck } from '../test/fakeNeck'
import { nextStepsFacts, painGuide } from './regionCopy'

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

describe('painGuide', () => {
  it("uses the region's own check-in thresholds", () => {
    expect(painGuide(shoulder.checkInThresholds)).toBe(
      'Fine: up to 3/10, settled by the next morning. 4/10 or more: make it easier.',
    )
  })

  it('follows the thresholds when they change', () => {
    expect(painGuide({ goodResponsePain: 2, flarePain: 5 })).toContain(
      'up to 2/10',
    )
    expect(painGuide({ goodResponsePain: 2, flarePain: 5 })).toContain(
      '5/10 or more',
    )
  })
})
