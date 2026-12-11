import { describe, expect, it } from 'vitest'

import { regions } from '.'

// Data checks that every registered region must pass. They catch the mistakes
// TypeScript cannot see, such as a duplicated question id or thresholds the
// wrong way round, the moment a new region file is added.
describe.each(regions.map((region) => [region.id, region] as const))(
  'region "%s"',
  (_id, region) => {
    it('has levels 1, 2 and 3, in order', () => {
      expect(region.levels.map((level) => level.number)).toEqual([1, 2, 3])
    })

    it('every level has at least one exercise', () => {
      for (const level of region.levels)
        expect(level.exercises.length).toBeGreaterThan(0)
    })

    it('question ids are unique within each step', () => {
      for (const ids of [
        region.redFlags.map((flag) => flag.id),
        region.exclusions.map((question) => question.id),
        region.irritabilityQuestions.map((question) => question.id),
      ])
        expect(new Set(ids).size).toBe(ids.length)
    })

    it('screening headlines are short enough to read at a glance', () => {
      for (const question of [...region.redFlags, ...region.exclusions])
        expect(question.headline.length).toBeLessThanOrEqual(60)
    })

    it('every exercise has a detail page with steps, easier and harder options and a reason', () => {
      for (const level of region.levels)
        for (const { id, detail } of level.exercises) {
          expect(detail, id).toBeDefined()
          expect(detail?.steps.length).toBeGreaterThan(0)
          expect(detail?.easier.length).toBeGreaterThan(0)
          expect(detail?.harder.length).toBeGreaterThan(0)
          expect(detail?.why.length).toBeGreaterThan(0)
        }
    })

    it('the good-response pain is below the flare pain', () => {
      const { flarePain, goodResponsePain } = region.checkInThresholds
      expect(goodResponsePain).toBeLessThan(flarePain)
    })
  },
)

describe('the registry', () => {
  it('has no duplicated region ids', () => {
    const ids = regions.map((region) => region.id)
    expect(new Set(ids).size).toBe(ids.length)
  })
})
