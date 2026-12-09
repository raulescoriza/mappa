import { describe, expect, it } from 'vitest'

import { shoulder } from '../domain/regions/shoulder'
import { painGuide } from './regionCopy'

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
