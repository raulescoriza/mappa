import { describe, expect, it } from 'vitest'

import { isValidSide } from './shapes'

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
