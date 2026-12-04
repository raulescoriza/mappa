import { describe, expect, it } from 'vitest'

import { flowReducer, type FlowState } from './flow'
import { progressOf } from './progress'

function run(events: Parameters<typeof flowReducer>[1][]): FlowState {
  return events.reduce(flowReducer, { step: 'map' } as FlowState)
}

const toShoulder = {
  type: 'SELECT_REGION',
  regionId: 'shoulder',
  side: 'right',
} as const

describe('progressOf', () => {
  it('shows no progress on the entry screen or the body map', () => {
    expect(progressOf({ step: 'entry' })).toBeNull()
    expect(progressOf({ step: 'map' })).toBeNull()
  })

  it('starts empty on the first red flag', () => {
    expect(progressOf(run([toShoulder]))).toEqual([0, 0, 0])
  })

  it('fills the first segment as red flags are answered', () => {
    const state = run([
      toShoulder,
      { type: 'ANSWER', questionId: 'cardiac', value: false },
    ])
    expect(progressOf(state)).toEqual([1 / 5, 0, 0])
  })

  it('the first segment is full once the red flags are cleared', () => {
    const state = run([
      toShoulder,
      ...['cardiac', 'trauma', 'infection', 'systemic', 'neuro'].map(
        (questionId) => ({ type: 'ANSWER', questionId, value: false }) as const,
      ),
      { type: 'SUBMIT_STEP' },
    ])
    expect(state.step).toBe('scope')
    expect(progressOf(state)).toEqual([1, 0, 0])
  })

  it('shows no progress once a red flag refers', () => {
    const state = run([
      toShoulder,
      { type: 'ANSWER', questionId: 'cardiac', value: true },
      { type: 'SUBMIT_STEP' },
    ])
    expect(state.step).toBe('referral')
    expect(progressOf(state)).toBeNull()
  })

  it('is full on the plan', () => {
    const state: FlowState = {
      step: 'plan',
      regionId: 'shoulder',
      side: 'right',
      answers: { redFlags: {}, scope: {}, irritability: [] },
      current: { level: 2, load: 'normal' },
    }
    expect(progressOf(state)).toEqual([1, 1, 1])
  })
})
