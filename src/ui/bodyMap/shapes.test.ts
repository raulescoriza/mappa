import { describe, expect, it } from 'vitest'

import { regions } from '../../domain/regions'
import { isValidSide, regionList, shapeFor } from './shapes'

describe('isValidSide', () => {
  it('a paired region accepts left and right', () => {
    expect(isValidSide('shoulder', 'left')).toBe(true)
    expect(isValidSide('shoulder', 'right')).toBe(true)
  })

  it('a paired region rejects center', () => {
    expect(isValidSide('shoulder', 'center')).toBe(false)
  })

  it('a midline region accepts only center', () => {
    expect(isValidSide('neck', 'center')).toBe(true)
    expect(isValidSide('neck', 'left')).toBe(false)
  })

  it('an unknown region is never valid', () => {
    expect(isValidSide('tail', 'center')).toBe(false)
  })
})

describe('every registered region', () => {
  it.each(regions.map((region) => region.id))(
    '"%s" can be selected on the front view, on every side it has',
    (id) => {
      const item = regionList.find((entry) => entry.regionId === id)
      expect(item).toBeDefined()
      for (const side of item!.sides) {
        expect(shapeFor(id, side)?.kind).toBe('path')
      }
    },
  )
})

describe('shapeFor', () => {
  it('finds the shape for a region and side', () => {
    expect(shapeFor('knee', 'left')?.label).toBe('Left knee')
  })

  it('finds nothing for a side the region does not have', () => {
    expect(shapeFor('knee', 'center')).toBeUndefined()
  })
})
