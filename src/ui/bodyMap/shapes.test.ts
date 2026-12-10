import { describe, expect, it } from 'vitest'

import { regions } from '../../domain/regions'
import {
  isOnView,
  isValidSide,
  regionList,
  shapeFor,
  sideMarkers,
  viewOf,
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
    '"%s" can be selected on the body map, on every side it has',
    (id) => {
      const item = regionList.find((entry) => entry.regionId === id)
      expect(item).toBeDefined()
      for (const side of item!.sides) {
        expect(shapeFor(id, side)).toBeDefined()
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
    const right = zoomPoint({ cx: 64, cy: 120 })
    const left = zoomPoint({ cx: 173.4, cy: 120 })
    expect(right.cx).toBeCloseTo(91.35)
    expect(left.cx).toBeCloseTo(146.05)
    expect(right.cy).toBe(120)
  })

  it('leaves a midline region where it is', () => {
    expect(zoomPoint({ cx: 118.7, cy: 88 }).cx).toBeCloseTo(118.7)
  })
})

describe('the two sides', () => {
  it('a left spot mirrors the right one across the middle of the body', () => {
    const right = shapeFor('knee', 'right')!.center
    const left = shapeFor('knee', 'left')!.center
    expect((right.cx + left.cx) / 2).toBeCloseTo(118.7)
    expect(left.cy).toBe(right.cy)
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

describe('viewOf', () => {
  it('a region on the front view is shown from the front', () => {
    expect(viewOf('knee', 'left')).toBe('front')
  })

  it('the neck is only on the back view', () => {
    expect(isOnView('neck', 'center', 'front')).toBe(false)
    expect(viewOf('neck', 'center')).toBe('back')
  })

  it('the lower back is only on the back view', () => {
    expect(isOnView('lumbar', 'center', 'front')).toBe(false)
    expect(viewOf('lumbar', 'center')).toBe('back')
    expect(shapeFor('lumbar', 'center')?.label).toBe('Lower back')
  })
})
