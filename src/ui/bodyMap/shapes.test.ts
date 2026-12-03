import { describe, expect, it } from 'vitest'

import { regions } from '../../domain/regions'
import { frontShapes, isValidSide, regionList } from './shapes'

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
        const shape = frontShapes.find(
          (entry) => entry.regionId === id && entry.side === side,
        )
        expect(shape?.kind).toBe('path')
      }
    },
  )
})
