import { describe, expect, it } from 'vitest'

import { regions } from '../../domain/regions'
import {
  isValidSide,
  regionList,
  shapeFor,
  sideMarkers,
  zoomPoint,
} from './shapes'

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

describe('zoomPoint', () => {
  it('leans halfway from the region toward the middle of the body', () => {
    expect(zoomPoint({ cx: 68, cy: 110 })).toEqual({ cx: 84, cy: 110 })
    expect(zoomPoint({ cx: 132, cy: 110 })).toEqual({ cx: 116, cy: 110 })
  })

  it('leaves a midline region where it is', () => {
    expect(zoomPoint({ cx: 100, cy: 80 })).toEqual({ cx: 100, cy: 80 })
  })
})

describe('sideMarkers', () => {
  it('the front view faces you: your right is on the left of the screen', () => {
    expect(sideMarkers('front').map((marker) => marker.text)).toEqual([
      'Your right',
      'Your left',
    ])
  })

  it('the back view is the other way round', () => {
    expect(sideMarkers('back').map((marker) => marker.text)).toEqual([
      'Your left',
      'Your right',
    ])
  })
})
