import { describe, expect, it, vi } from 'vitest'

import { fakeNeck } from '../test/fakeNeck'
import type { CheckIn } from '../domain/types'
import { flowReducer, type FlowEvent, type FlowState } from './flow'

// Replace the real region registry (only the shoulder) with one that holds
// only the fake neck. The flow code is not changed at all: if the whole flow
// works here, adding a region really is "add a data file and register it".
vi.mock('../domain/regions', async () => {
  const fixture = await import('../test/fakeNeck')
  const neck = fixture.fakeNeck
  return {
    regions: [neck],
    isRegisteredRegion: (id: string) => id === neck.id,
    getRegion: (id: string) => {
      if (id !== neck.id) throw new Error(`Unknown region: "${id}"`)
      return neck
    },
  }
})

function run(state: FlowState, events: FlowEvent[]): FlowState {
  return events.reduce(flowReducer, state)
}

const answerNoRedFlags: FlowEvent[] = fakeNeck.redFlags.map((flag) => ({
  type: 'ANSWER',
  questionId: flag.id,
  value: false,
}))

const answerNoExclusions: FlowEvent[] = fakeNeck.exclusions.map((q) => ({
  type: 'ANSWER',
  questionId: q.id,
  value: false,
}))

const answerLowIrritability: FlowEvent[] = [
  { type: 'ANSWER', questionId: 'fake-irritability-a', value: 'Low A' },
  { type: 'ANSWER', questionId: 'fake-irritability-b', value: 'Low B' },
]

const toPlan: FlowEvent[] = [
  { type: 'SELECT_REGION', regionId: 'neck', side: 'center' },
  ...answerNoRedFlags,
  { type: 'SUBMIT_STEP' },
  ...answerNoExclusions,
  { type: 'SUBMIT_STEP' },
  ...answerLowIrritability,
  { type: 'SUBMIT_STEP' },
]

describe('a region without a side, from a data file only', () => {
  it('the neck is selected with side center', () => {
    const state = run({ step: 'map' }, toPlan.slice(0, 1))
    expect(state).toMatchObject({
      step: 'redFlags',
      regionId: 'neck',
      side: 'center',
    })
  })

  it('the neck cannot be selected with a left or right side', () => {
    const map: FlowState = { step: 'map' }
    expect(
      flowReducer(map, {
        type: 'SELECT_REGION',
        regionId: 'neck',
        side: 'left',
      }),
    ).toBe(map)
  })

  it('the shoulder is not available when it is not registered', () => {
    const map: FlowState = { step: 'map' }
    expect(
      flowReducer(map, {
        type: 'SELECT_REGION',
        regionId: 'shoulder',
        side: 'right',
      }),
    ).toBe(map)
  })

  it('two red flags answered are enough to continue', () => {
    const state = run({ step: 'map' }, toPlan.slice(0, 4))
    expect(state.step).toBe('scope')
  })

  it("a yes on the region's own red flag refers with its own copy", () => {
    const state = run({ step: 'map' }, [
      { type: 'SELECT_REGION', regionId: 'neck', side: 'center' },
      { type: 'ANSWER', questionId: 'fake-flag-a', value: true },
      { type: 'ANSWER', questionId: 'fake-flag-b', value: false },
      { type: 'SUBMIT_STEP' },
    ])
    expect(state).toMatchObject({
      step: 'referral',
      side: 'center',
      flag: { referralCopy: 'Fake referral A.' },
    })
  })

  it("low irritability starts at the region's own level (3, not the shoulder's 2)", () => {
    const state = run({ step: 'map' }, toPlan)
    expect(state).toMatchObject({
      step: 'plan',
      side: 'center',
      current: { level: 3, load: 'normal' },
    })
  })

  it("the check-in uses the region's own thresholds", () => {
    // Pain 5 is a flare for the shoulder (flarePain 4) but not for the fake
    // neck (flarePain 6), and it is above its good-response pain (1): stay.
    const checkIn: CheckIn = {
      painDuring: 5,
      nextMorning: 'betterOrSame',
      allSetsCompleted: true,
      worseNextMorningTwice: false,
    }
    const state = run({ step: 'map' }, [
      ...toPlan,
      { type: 'SUBMIT_STEP' },
      { type: 'SUBMIT_CHECK_IN', checkIn },
    ])
    expect(state).toMatchObject({
      step: 'plan',
      current: { level: 3, load: 'normal' },
      lastDecision: 'stay',
    })
  })
})
