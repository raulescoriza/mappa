import { describe, expect, it } from 'vitest'

import { redFlagsByUrgency } from '../domain/engine'
import { shoulder } from '../domain/regions/shoulder'
import type { CheckIn } from '../domain/types'
import {
  focusOf,
  flowReducer,
  initialState,
  noAnswers,
  type FlowAnswers,
  type FlowState,
} from './flow'

const mapState: FlowState = { step: 'map' }

const goodCheckIn: CheckIn = {
  painDuring: 2,
  nextMorning: 'betterOrSame',
  allSetsCompleted: true,
  worseNextMorningTwice: false,
}

function toRedFlags(side: 'left' | 'right' = 'right'): FlowState {
  return flowReducer(mapState, {
    type: 'SELECT_REGION',
    regionId: 'shoulder',
    side,
  })
}

function toRedFlagsAnswered(value: boolean): FlowState {
  let state = toRedFlags()
  for (const flag of shoulder.redFlags) {
    state = flowReducer(state, { type: 'ANSWER', questionId: flag.id, value })
  }
  return state
}

function toExclusions(): FlowState {
  return flowReducer(toRedFlagsAnswered(false), { type: 'SUBMIT_STEP' })
}

function toIrritability(): FlowState {
  let state = toExclusions()
  for (const question of shoulder.exclusions) {
    state = flowReducer(state, {
      type: 'ANSWER',
      questionId: question.id,
      value: false,
    })
  }
  return flowReducer(state, { type: 'SUBMIT_STEP' })
}

const redFlagsAllNo = Object.fromEntries(
  shoulder.redFlags.map((flag) => [flag.id, false]),
)

const scopeAllNo = Object.fromEntries(
  shoulder.exclusions.map((question) => [question.id, false]),
)

function irritabilityAnswers(
  irritability: keyof typeof irritabilityLabels,
): FlowAnswers['irritability'] {
  return shoulder.irritabilityQuestions.map((question, index) => ({
    questionId: question.id,
    label: irritabilityLabels[irritability][index],
  }))
}

function answersUntilPlan(
  irritability: keyof typeof irritabilityLabels,
): FlowAnswers {
  return {
    redFlags: redFlagsAllNo,
    scope: scopeAllNo,
    irritability: irritabilityAnswers(irritability),
  }
}

const irritabilityLabels = {
  high: ['Yes', 'Almost every night', 'Hours'],
  moderate: ['Sometimes', 'Sometimes', 'Less than 1 hour'],
  low: ['No', 'Rarely', 'Minutes'],
} as const

function toPlan(irritability: keyof typeof irritabilityLabels): FlowState {
  let state = toIrritability()
  shoulder.irritabilityQuestions.forEach((question, index) => {
    state = flowReducer(state, {
      type: 'ANSWER',
      questionId: question.id,
      value: irritabilityLabels[irritability][index],
    })
  })
  return flowReducer(state, { type: 'SUBMIT_STEP' })
}

describe('the entry screen', () => {
  it('the app opens on the entry screen', () => {
    expect(initialState).toEqual({ step: 'entry' })
  })

  it('starting the demo goes to the body map', () => {
    expect(flowReducer(initialState, { type: 'START' })).toEqual({
      step: 'map',
    })
  })

  it('a region cannot be selected before the notice is accepted', () => {
    expect(
      flowReducer(initialState, {
        type: 'SELECT_REGION',
        regionId: 'shoulder',
        side: 'right',
      }),
    ).toBe(initialState)
  })

  it('other events on the entry screen are ignored', () => {
    expect(flowReducer(initialState, { type: 'SUBMIT_STEP' })).toBe(
      initialState,
    )
    expect(flowReducer(initialState, { type: 'BACK' })).toBe(initialState)
  })

  it('start is ignored once the flow has begun', () => {
    expect(flowReducer(mapState, { type: 'START' })).toBe(mapState)
    const redFlags = toRedFlags()
    expect(flowReducer(redFlags, { type: 'START' })).toBe(redFlags)
  })
})

describe('selecting a region', () => {
  it('selecting the shoulder goes to the red-flag questions', () => {
    const state = flowReducer(mapState, {
      type: 'SELECT_REGION',
      regionId: 'shoulder',
      side: 'right',
    })
    expect(state).toEqual({
      step: 'redFlags',
      regionId: 'shoulder',
      side: 'right',
      answers: noAnswers,
    })
  })

  it('the selected side is kept on the red-flag screen', () => {
    const state = flowReducer(mapState, {
      type: 'SELECT_REGION',
      regionId: 'shoulder',
      side: 'left',
    })
    expect(state).toEqual({
      step: 'redFlags',
      regionId: 'shoulder',
      side: 'left',
      answers: noAnswers,
    })
  })

  it('selecting a region that is not registered is ignored', () => {
    expect(
      flowReducer(mapState, {
        type: 'SELECT_REGION',
        regionId: 'lumbar',
        side: 'left',
      }),
    ).toBe(mapState)
  })

  it('a side the region does not have is ignored', () => {
    expect(
      flowReducer(mapState, {
        type: 'SELECT_REGION',
        regionId: 'shoulder',
        side: 'center',
      }),
    ).toBe(mapState)
  })
})

describe('the red-flag screen', () => {
  it('any red flag answered yes goes to the referral screen', () => {
    for (const target of shoulder.redFlags) {
      let state = toRedFlags()
      for (const flag of shoulder.redFlags) {
        state = flowReducer(state, {
          type: 'ANSWER',
          questionId: flag.id,
          value: flag.id === target.id,
        })
      }
      state = flowReducer(state, { type: 'SUBMIT_STEP' })
      expect(state).toEqual({
        step: 'referral',
        regionId: 'shoulder',
        side: 'right',
        flag: target,
      })
    }
  })

  it('all red flags answered no go to the exclusion questions', () => {
    const state = flowReducer(toRedFlagsAnswered(false), {
      type: 'SUBMIT_STEP',
    })
    expect(state).toEqual({
      step: 'scope',
      regionId: 'shoulder',
      side: 'right',
      answers: { ...noAnswers, redFlags: redFlagsAllNo },
    })
  })

  it('several red flags answered yes refer to the most urgent one', () => {
    let state = toRedFlags()
    for (const flag of shoulder.redFlags) {
      state = flowReducer(state, {
        type: 'ANSWER',
        questionId: flag.id,
        value: flag.id === 'trauma' || flag.id === 'cardiac',
      })
    }
    state = flowReducer(state, { type: 'SUBMIT_STEP' })
    expect(state).toEqual({
      step: 'referral',
      regionId: 'shoulder',
      side: 'right',
      flag: expect.objectContaining({ id: 'cardiac', urgency: 'emergency' }),
    })
  })

  it('submitting with unanswered questions and no yes stays on the screen', () => {
    let state = toRedFlags()
    for (const flag of redFlagsByUrgency(shoulder).slice(0, 3)) {
      state = flowReducer(state, {
        type: 'ANSWER',
        questionId: flag.id,
        value: false,
      })
    }
    expect(flowReducer(state, { type: 'SUBMIT_STEP' })).toBe(state)
  })

  it('a yes refers straight away, without the questions after it', () => {
    let state = toRedFlags()
    state = flowReducer(state, {
      type: 'ANSWER',
      questionId: 'cardiac',
      value: true,
    })
    expect(flowReducer(state, { type: 'SUBMIT_STEP' })).toEqual({
      step: 'referral',
      regionId: 'shoulder',
      side: 'right',
      flag: expect.objectContaining({ id: 'cardiac' }),
    })
  })

  it('a back from the red flags goes to the body map with the region still picked', () => {
    expect(flowReducer(toRedFlags('left'), { type: 'BACK' })).toEqual({
      step: 'map',
      picked: { regionId: 'shoulder', side: 'left' },
    })
  })

  it('an answer to a question that is not on this screen is ignored', () => {
    const state = toRedFlags()
    expect(
      flowReducer(state, {
        type: 'ANSWER',
        questionId: 'surgery',
        value: true,
      }),
    ).toBe(state)
  })
})

describe('the exclusion screen', () => {
  it('any exclusion answered yes goes to the out-of-scope screen', () => {
    for (const target of shoulder.exclusions) {
      let state = toExclusions()
      for (const question of shoulder.exclusions) {
        state = flowReducer(state, {
          type: 'ANSWER',
          questionId: question.id,
          value: question.id === target.id,
        })
      }
      state = flowReducer(state, { type: 'SUBMIT_STEP' })
      expect(state).toEqual({
        step: 'outOfScope',
        regionId: 'shoulder',
        side: 'right',
        reason: target,
      })
    }
  })

  it('exclusions answered no go to the irritability questions', () => {
    let state = toExclusions()
    for (const question of shoulder.exclusions) {
      state = flowReducer(state, {
        type: 'ANSWER',
        questionId: question.id,
        value: false,
      })
    }
    expect(flowReducer(state, { type: 'SUBMIT_STEP' })).toEqual({
      step: 'irritability',
      regionId: 'shoulder',
      side: 'right',
      answers: { ...noAnswers, redFlags: redFlagsAllNo, scope: scopeAllNo },
    })
  })

  it('submitting with an unanswered exclusion stays on the screen', () => {
    let state = toExclusions()
    state = flowReducer(state, {
      type: 'ANSWER',
      questionId: 'surgery',
      value: false,
    })
    expect(flowReducer(state, { type: 'SUBMIT_STEP' })).toBe(state)
  })

  it('a back from the exclusions goes to the red flags with their answers kept', () => {
    expect(flowReducer(toExclusions(), { type: 'BACK' })).toEqual({
      step: 'redFlags',
      regionId: 'shoulder',
      side: 'right',
      answers: { ...noAnswers, redFlags: redFlagsAllNo },
    })
  })

  it('exclusion answers given before going back are kept when returning', () => {
    let state = toExclusions()
    state = flowReducer(state, {
      type: 'ANSWER',
      questionId: 'surgery',
      value: false,
    })
    state = flowReducer(state, { type: 'BACK' })
    state = flowReducer(state, { type: 'SUBMIT_STEP' })
    expect(state).toEqual({
      step: 'scope',
      regionId: 'shoulder',
      side: 'right',
      answers: {
        ...noAnswers,
        redFlags: redFlagsAllNo,
        scope: { surgery: false },
      },
    })
  })

  it('a red flag changed to yes after going back still refers', () => {
    let state = flowReducer(toExclusions(), { type: 'BACK' })
    state = flowReducer(state, {
      type: 'ANSWER',
      questionId: 'cardiac',
      value: true,
    })
    state = flowReducer(state, { type: 'SUBMIT_STEP' })
    expect(state.step).toBe('referral')
  })
})

describe('the referral and out-of-scope screens', () => {
  it('the referral screen only restarts the flow', () => {
    const state = flowReducer(toRedFlagsAnswered(true), { type: 'SUBMIT_STEP' })
    expect(state.step).toBe('referral')
    expect(flowReducer(state, { type: 'SUBMIT_STEP' })).toBe(state)
    expect(flowReducer(state, { type: 'BACK' })).toBe(state)
    expect(
      flowReducer(state, {
        type: 'ANSWER',
        questionId: 'cardiac',
        value: true,
      }),
    ).toBe(state)
    expect(flowReducer(state, { type: 'RESTART' })).toEqual({ step: 'map' })
  })

  it('the out-of-scope screen only restarts the flow', () => {
    let state = toExclusions()
    state = flowReducer(state, {
      type: 'ANSWER',
      questionId: 'surgery',
      value: true,
    })
    state = flowReducer(state, {
      type: 'ANSWER',
      questionId: 'passiveRom',
      value: false,
    })
    const outOfScope = flowReducer(state, { type: 'SUBMIT_STEP' })
    expect(outOfScope.step).toBe('outOfScope')
    expect(flowReducer(outOfScope, { type: 'SUBMIT_STEP' })).toBe(outOfScope)
    expect(flowReducer(outOfScope, { type: 'RESTART' })).toEqual({
      step: 'map',
    })
  })
})

describe('the irritability questions', () => {
  it('high irritability starts the plan at level 1', () => {
    expect(toPlan('high')).toEqual({
      step: 'plan',
      regionId: 'shoulder',
      side: 'right',
      answers: answersUntilPlan('high'),
      current: { level: 1, load: 'normal' },
    })
  })

  it('moderate irritability starts the plan at level 2', () => {
    expect(toPlan('moderate')).toEqual({
      step: 'plan',
      regionId: 'shoulder',
      side: 'right',
      answers: answersUntilPlan('moderate'),
      current: { level: 2, load: 'normal' },
    })
  })

  it('low irritability starts the plan at level 2', () => {
    expect(toPlan('low')).toEqual({
      step: 'plan',
      regionId: 'shoulder',
      side: 'right',
      answers: answersUntilPlan('low'),
      current: { level: 2, load: 'normal' },
    })
  })

  it('the chosen side is kept until the plan', () => {
    let state = toRedFlags('left')
    for (const flag of shoulder.redFlags) {
      state = flowReducer(state, {
        type: 'ANSWER',
        questionId: flag.id,
        value: false,
      })
    }
    state = flowReducer(state, { type: 'SUBMIT_STEP' })
    for (const question of shoulder.exclusions) {
      state = flowReducer(state, {
        type: 'ANSWER',
        questionId: question.id,
        value: false,
      })
    }
    state = flowReducer(state, { type: 'SUBMIT_STEP' })
    expect(state).toEqual({
      step: 'irritability',
      regionId: 'shoulder',
      side: 'left',
      answers: { ...noAnswers, redFlags: redFlagsAllNo, scope: scopeAllNo },
    })
  })

  it('submitting with an unanswered question stays on the screen', () => {
    let state = toIrritability()
    state = flowReducer(state, {
      type: 'ANSWER',
      questionId: 'painAtRest',
      value: 'Yes',
    })
    expect(flowReducer(state, { type: 'SUBMIT_STEP' })).toBe(state)
  })

  it('an answer with an option that is not on the question is ignored', () => {
    const state = toIrritability()
    expect(
      flowReducer(state, {
        type: 'ANSWER',
        questionId: 'painAfterActivity',
        value: 'Sometimes',
      }),
    ).toBe(state)
  })

  it('a back from the irritability questions goes to the exclusions with their answers kept', () => {
    expect(flowReducer(toIrritability(), { type: 'BACK' })).toEqual({
      step: 'scope',
      regionId: 'shoulder',
      side: 'right',
      answers: { ...noAnswers, redFlags: redFlagsAllNo, scope: scopeAllNo },
    })
  })
})

describe('the plan and the weekly check-in', () => {
  it('the plan screen goes to the weekly check-in', () => {
    const state: FlowState = {
      step: 'plan',
      regionId: 'shoulder',
      side: 'right',
      answers: noAnswers,
      current: { level: 2, load: 'reduced' },
    }
    expect(flowReducer(state, { type: 'SUBMIT_STEP' })).toEqual({
      step: 'checkIn',
      regionId: 'shoulder',
      side: 'right',
      answers: noAnswers,
      current: { level: 2, load: 'reduced' },
    })
  })

  it('a good check-in at level 1 levels up to level 2', () => {
    const state: FlowState = {
      step: 'checkIn',
      regionId: 'shoulder',
      side: 'right',
      answers: noAnswers,
      current: { level: 1, load: 'normal' },
    }
    expect(
      flowReducer(state, { type: 'SUBMIT_CHECK_IN', checkIn: goodCheckIn }),
    ).toEqual({
      step: 'plan',
      regionId: 'shoulder',
      side: 'right',
      answers: noAnswers,
      current: { level: 2, load: 'normal' },
      lastDecision: 'up',
    })
  })

  it('a flare at normal load keeps the level and reduces the load', () => {
    const state: FlowState = {
      step: 'checkIn',
      regionId: 'shoulder',
      side: 'right',
      answers: noAnswers,
      current: { level: 2, load: 'normal' },
    }
    const flare: CheckIn = { ...goodCheckIn, painDuring: 6 }
    expect(
      flowReducer(state, { type: 'SUBMIT_CHECK_IN', checkIn: flare }),
    ).toEqual({
      step: 'plan',
      regionId: 'shoulder',
      side: 'right',
      answers: noAnswers,
      current: { level: 2, load: 'reduced' },
      lastDecision: 'reduceLoad',
    })
  })

  it('a good check-in at level 3 stays at level 3', () => {
    const state: FlowState = {
      step: 'checkIn',
      regionId: 'shoulder',
      side: 'right',
      answers: noAnswers,
      current: { level: 3, load: 'normal' },
    }
    expect(
      flowReducer(state, { type: 'SUBMIT_CHECK_IN', checkIn: goodCheckIn }),
    ).toEqual({
      step: 'plan',
      regionId: 'shoulder',
      side: 'right',
      answers: noAnswers,
      current: { level: 3, load: 'normal' },
      lastDecision: 'up',
    })
  })

  it('a flare at a reduced load on level 2 steps down a level', () => {
    const state: FlowState = {
      step: 'checkIn',
      regionId: 'shoulder',
      side: 'right',
      answers: noAnswers,
      current: { level: 2, load: 'reduced' },
    }
    const flare: CheckIn = { ...goodCheckIn, painDuring: 5 }
    expect(
      flowReducer(state, { type: 'SUBMIT_CHECK_IN', checkIn: flare }),
    ).toEqual({
      step: 'plan',
      regionId: 'shoulder',
      side: 'right',
      answers: noAnswers,
      current: { level: 1, load: 'normal' },
      lastDecision: 'down',
    })
  })

  it('a good check-in at a reduced load restores the normal load', () => {
    const state: FlowState = {
      step: 'checkIn',
      regionId: 'shoulder',
      side: 'right',
      answers: noAnswers,
      current: { level: 2, load: 'reduced' },
    }
    expect(
      flowReducer(state, { type: 'SUBMIT_CHECK_IN', checkIn: goodCheckIn }),
    ).toEqual({
      step: 'plan',
      regionId: 'shoulder',
      side: 'right',
      answers: noAnswers,
      current: { level: 2, load: 'normal' },
      lastDecision: 'restoreLoad',
    })
  })

  it('a check-in that is neither a flare nor a good response keeps level and load', () => {
    const state: FlowState = {
      step: 'checkIn',
      regionId: 'shoulder',
      side: 'right',
      answers: noAnswers,
      current: { level: 2, load: 'normal' },
    }
    const notEnough: CheckIn = { ...goodCheckIn, allSetsCompleted: false }
    expect(
      flowReducer(state, { type: 'SUBMIT_CHECK_IN', checkIn: notEnough }),
    ).toEqual({
      step: 'plan',
      regionId: 'shoulder',
      side: 'right',
      answers: noAnswers,
      current: { level: 2, load: 'normal' },
      lastDecision: 'stay',
    })
  })

  it('walking through the whole flow from the entry screen ends back on the plan screen', () => {
    let state = initialState
    state = flowReducer(state, { type: 'START' })
    state = flowReducer(state, {
      type: 'SELECT_REGION',
      regionId: 'shoulder',
      side: 'right',
    })
    for (const flag of shoulder.redFlags) {
      state = flowReducer(state, {
        type: 'ANSWER',
        questionId: flag.id,
        value: false,
      })
    }
    state = flowReducer(state, { type: 'SUBMIT_STEP' })
    for (const question of shoulder.exclusions) {
      state = flowReducer(state, {
        type: 'ANSWER',
        questionId: question.id,
        value: false,
      })
    }
    state = flowReducer(state, { type: 'SUBMIT_STEP' })
    shoulder.irritabilityQuestions.forEach((question, index) => {
      state = flowReducer(state, {
        type: 'ANSWER',
        questionId: question.id,
        value: irritabilityLabels.low[index],
      })
    })
    state = flowReducer(state, { type: 'SUBMIT_STEP' })
    expect(state).toEqual({
      step: 'plan',
      regionId: 'shoulder',
      side: 'right',
      answers: answersUntilPlan('low'),
      current: { level: 2, load: 'normal' },
    })
    state = flowReducer(state, { type: 'SUBMIT_STEP' })
    expect(state).toEqual({
      step: 'checkIn',
      regionId: 'shoulder',
      side: 'right',
      answers: answersUntilPlan('low'),
      current: { level: 2, load: 'normal' },
    })
    state = flowReducer(state, {
      type: 'SUBMIT_CHECK_IN',
      checkIn: goodCheckIn,
    })
    expect(state).toEqual({
      step: 'plan',
      regionId: 'shoulder',
      side: 'right',
      answers: answersUntilPlan('low'),
      current: { level: 3, load: 'normal' },
      lastDecision: 'up',
    })
  })

  it('a back from the check-in goes back to the plan', () => {
    const state: FlowState = {
      step: 'checkIn',
      regionId: 'shoulder',
      side: 'right',
      answers: noAnswers,
      current: { level: 2, load: 'normal' },
    }
    expect(flowReducer(state, { type: 'BACK' })).toEqual({
      step: 'plan',
      regionId: 'shoulder',
      side: 'right',
      answers: noAnswers,
      current: { level: 2, load: 'normal' },
    })
  })

  it('a back from the check-in keeps the previous decision on the plan', () => {
    const state: FlowState = {
      step: 'checkIn',
      regionId: 'shoulder',
      side: 'right',
      answers: noAnswers,
      current: { level: 2, load: 'normal' },
      lastDecision: 'up',
    }
    expect(flowReducer(state, { type: 'BACK' })).toEqual({
      step: 'plan',
      regionId: 'shoulder',
      side: 'right',
      answers: noAnswers,
      current: { level: 2, load: 'normal' },
      lastDecision: 'up',
    })
  })

  it('a plan reached from the irritability questions has no recorded decision', () => {
    const plan = toPlan('low')
    if (plan.step !== 'plan') throw new Error('expected the plan screen')
    expect(plan).toEqual({
      step: 'plan',
      regionId: 'shoulder',
      side: 'right',
      answers: answersUntilPlan('low'),
      current: { level: 2, load: 'normal' },
    })
    expect(plan.lastDecision).toBeUndefined()
  })

  it('a back from the plan goes to the irritability questions with their answers kept', () => {
    expect(flowReducer(toPlan('high'), { type: 'BACK' })).toEqual({
      step: 'irritability',
      regionId: 'shoulder',
      side: 'right',
      answers: answersUntilPlan('high'),
    })
  })

  it('a check-in submitted anywhere else is ignored', () => {
    expect(
      flowReducer(initialState, {
        type: 'SUBMIT_CHECK_IN',
        checkIn: goodCheckIn,
      }),
    ).toBe(initialState)
  })

  it('a restart from any screen goes to the body map, not the entry screen', () => {
    const screens: FlowState[] = [
      initialState,
      mapState,
      toRedFlags(),
      toIrritability(),
      toPlan('high'),
      {
        step: 'referral',
        regionId: 'shoulder',
        side: 'right',
        flag: shoulder.redFlags[0],
      },
      {
        step: 'outOfScope',
        regionId: 'shoulder',
        side: 'right',
        reason: shoulder.exclusions[0],
      },
      {
        step: 'checkIn',
        regionId: 'shoulder',
        side: 'right',
        answers: noAnswers,
        current: { level: 2, load: 'normal' },
      },
    ]
    for (const screen of screens) {
      expect(flowReducer(screen, { type: 'RESTART' })).toEqual({ step: 'map' })
    }
  })
})

describe('picking a region on the body map', () => {
  it('a pick highlights the region and stays on the map', () => {
    expect(
      flowReducer(mapState, {
        type: 'PICK_REGION',
        regionId: 'knee',
        side: 'left',
      }),
    ).toEqual({ step: 'map', picked: { regionId: 'knee', side: 'left' } })
  })

  it('a new pick replaces the old one', () => {
    const picked = flowReducer(mapState, {
      type: 'PICK_REGION',
      regionId: 'knee',
      side: 'left',
    })
    expect(
      flowReducer(picked, {
        type: 'PICK_REGION',
        regionId: 'shoulder',
        side: 'right',
      }),
    ).toEqual({ step: 'map', picked: { regionId: 'shoulder', side: 'right' } })
  })

  it('a region that is not available, or a wrong side, cannot be picked', () => {
    expect(
      flowReducer(mapState, {
        type: 'PICK_REGION',
        regionId: 'lumbar',
        side: 'left',
      }),
    ).toBe(mapState)
    expect(
      flowReducer(mapState, {
        type: 'PICK_REGION',
        regionId: 'knee',
        side: 'center',
      }),
    ).toBe(mapState)
  })

  it('clearing the pick leaves nothing highlighted', () => {
    const picked = flowReducer(mapState, {
      type: 'PICK_REGION',
      regionId: 'knee',
      side: 'left',
    })
    expect(flowReducer(picked, { type: 'CLEAR_PICK' })).toEqual({ step: 'map' })
  })

  it('a restart clears the pick', () => {
    const back = flowReducer(toRedFlags(), { type: 'BACK' })
    expect(flowReducer(back, { type: 'RESTART' })).toEqual({ step: 'map' })
  })
})

describe('where the body stage zooms', () => {
  it('shows the whole body on the entry screen and the body map', () => {
    expect(focusOf(initialState)).toBeNull()
    expect(focusOf(mapState)).toBeNull()
    expect(
      focusOf({ step: 'map', picked: { regionId: 'knee', side: 'left' } }),
    ).toBeNull()
  })

  it('zooms to the region the questions are about, on every later step', () => {
    const redFlags = toRedFlags('left')
    expect(focusOf(redFlags)).toEqual({ regionId: 'shoulder', side: 'left' })
    const referral = flowReducer(toRedFlagsAnswered(true), {
      type: 'SUBMIT_STEP',
    })
    expect(referral.step).toBe('referral')
    expect(focusOf(referral)).toEqual({ regionId: 'shoulder', side: 'right' })
  })
})
