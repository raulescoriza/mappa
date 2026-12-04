import {
  checkScope,
  classifyIrritability,
  evaluateCheckIn,
  screenRedFlags,
  startingLevel,
} from '../domain/engine'
import { getRegion, isRegisteredRegion } from '../domain/regions'
import type {
  CheckIn,
  CheckInDecision,
  ExclusionAnswers,
  ExclusionQuestion,
  IrritabilityAnswer,
  LevelState,
  RedFlag,
  RedFlagAnswers,
} from '../domain/types'
import { isValidSide } from './bodyMap/shapes'
import type { RegionSide } from './bodyMap/shapes'

/**
 * Every answer given so far for the selected region. It travels with the
 * flow, so going back to an earlier step shows the answers already given
 * instead of an empty form.
 */
export type FlowAnswers = {
  redFlags: RedFlagAnswers
  scope: ExclusionAnswers
  irritability: IrritabilityAnswer[]
}

export const noAnswers: FlowAnswers = {
  redFlags: {},
  scope: {},
  irritability: [],
}

/** A region and side on the body: the one picked on the map, or the one the
 * questions are about. */
export type BodySpot = { regionId: string; side: RegionSide }

export type FlowState =
  | { step: 'entry' }
  | { step: 'map'; picked?: BodySpot }
  | {
      step: 'redFlags'
      regionId: string
      side: RegionSide
      answers: FlowAnswers
    }
  | { step: 'scope'; regionId: string; side: RegionSide; answers: FlowAnswers }
  | { step: 'referral'; regionId: string; side: RegionSide; flag: RedFlag }
  | {
      step: 'outOfScope'
      regionId: string
      side: RegionSide
      reason: ExclusionQuestion
    }
  | {
      step: 'irritability'
      regionId: string
      side: RegionSide
      answers: FlowAnswers
    }
  | {
      step: 'plan'
      regionId: string
      side: RegionSide
      answers: FlowAnswers
      current: LevelState
      lastDecision?: CheckInDecision
    }
  | {
      step: 'checkIn'
      regionId: string
      side: RegionSide
      answers: FlowAnswers
      current: LevelState
      lastDecision?: CheckInDecision
    }

export type FlowEvent =
  | { type: 'START' }
  | { type: 'PICK_REGION'; regionId: string; side: RegionSide }
  | { type: 'CLEAR_PICK' }
  | { type: 'SELECT_REGION'; regionId: string; side: RegionSide }
  | { type: 'ANSWER'; questionId: string; value: string | boolean }
  | { type: 'SUBMIT_STEP' }
  | { type: 'SUBMIT_CHECK_IN'; checkIn: CheckIn }
  | { type: 'BACK' }
  | { type: 'RESTART' }

// The app opens on the entry screen, so the demo notice is read before any
// question is asked.
export const initialState: FlowState = { step: 'entry' }

export function flowReducer(state: FlowState, event: FlowEvent): FlowState {
  // A restart goes back to the body map, not the entry screen: the person has
  // already read the notice in this session.
  if (event.type === 'RESTART') return { step: 'map' }

  switch (state.step) {
    case 'entry': {
      if (event.type === 'START') return { step: 'map' }
      return state
    }

    case 'map': {
      const valid =
        (event.type === 'PICK_REGION' || event.type === 'SELECT_REGION') &&
        isRegisteredRegion(event.regionId) &&
        isValidSide(event.regionId, event.side)
      // Picking only highlights the region on the map. Selecting (the
      // "Continue" button) starts the questions for it.
      if (event.type === 'PICK_REGION' && valid) {
        return {
          step: 'map',
          picked: { regionId: event.regionId, side: event.side },
        }
      }
      if (event.type === 'CLEAR_PICK') return { step: 'map' }
      if (event.type === 'SELECT_REGION' && valid) {
        return {
          step: 'redFlags',
          regionId: event.regionId,
          side: event.side,
          answers: noAnswers,
        }
      }
      return state
    }

    case 'redFlags': {
      const region = getRegion(state.regionId)
      if (event.type === 'ANSWER' && typeof event.value === 'boolean') {
        if (!region.redFlags.some((flag) => flag.id === event.questionId))
          return state
        return {
          ...state,
          answers: {
            ...state.answers,
            redFlags: {
              ...state.answers.redFlags,
              [event.questionId]: event.value,
            },
          },
        }
      }
      if (event.type === 'SUBMIT_STEP') {
        if (!region.redFlags.every((flag) => flag.id in state.answers.redFlags))
          return state
        const result = screenRedFlags(region, state.answers.redFlags)
        if (result.result === 'refer') {
          return {
            step: 'referral',
            regionId: state.regionId,
            side: state.side,
            flag: result.flag,
          }
        }
        return { ...state, step: 'scope' }
      }
      // Back on the body map the region stays picked, so "Continue" goes
      // straight back in. The answers are not kept: the person may pick
      // another region.
      if (event.type === 'BACK') {
        return {
          step: 'map',
          picked: { regionId: state.regionId, side: state.side },
        }
      }
      return state
    }

    case 'scope': {
      const region = getRegion(state.regionId)
      if (event.type === 'ANSWER' && typeof event.value === 'boolean') {
        if (
          !region.exclusions.some(
            (question) => question.id === event.questionId,
          )
        )
          return state
        return {
          ...state,
          answers: {
            ...state.answers,
            scope: { ...state.answers.scope, [event.questionId]: event.value },
          },
        }
      }
      if (event.type === 'SUBMIT_STEP') {
        if (
          !region.exclusions.every(
            (question) => question.id in state.answers.scope,
          )
        )
          return state
        const result = checkScope(region, state.answers.scope)
        if (result.result === 'outOfScope') {
          return {
            step: 'outOfScope',
            regionId: state.regionId,
            side: state.side,
            reason: result.reason,
          }
        }
        return { ...state, step: 'irritability' }
      }
      if (event.type === 'BACK') return { ...state, step: 'redFlags' }
      return state
    }

    case 'referral':
    case 'outOfScope':
      return state

    case 'irritability': {
      const region = getRegion(state.regionId)
      if (event.type === 'ANSWER' && typeof event.value === 'string') {
        const question = region.irritabilityQuestions.find(
          (q) => q.id === event.questionId,
        )
        if (question === undefined) return state
        if (!question.options.some((option) => option.label === event.value))
          return state
        const irritability = [
          ...state.answers.irritability.filter(
            (answer) => answer.questionId !== event.questionId,
          ),
          { questionId: event.questionId, label: event.value },
        ]
        return { ...state, answers: { ...state.answers, irritability } }
      }
      if (event.type === 'SUBMIT_STEP') {
        const allAnswered = region.irritabilityQuestions.every((question) =>
          state.answers.irritability.some(
            (answer) => answer.questionId === question.id,
          ),
        )
        if (!allAnswered) return state
        const irritability = classifyIrritability(
          region,
          state.answers.irritability,
        )
        const level = startingLevel(region, irritability)
        return {
          step: 'plan',
          regionId: state.regionId,
          side: state.side,
          answers: state.answers,
          current: { level, load: 'normal' },
        }
      }
      if (event.type === 'BACK') return { ...state, step: 'scope' }
      return state
    }

    case 'plan': {
      if (event.type === 'SUBMIT_STEP') return { ...state, step: 'checkIn' }
      if (event.type === 'BACK') {
        return {
          step: 'irritability',
          regionId: state.regionId,
          side: state.side,
          answers: state.answers,
        }
      }
      return state
    }

    case 'checkIn': {
      const region = getRegion(state.regionId)
      if (event.type === 'SUBMIT_CHECK_IN') {
        const result = evaluateCheckIn(region, state.current, event.checkIn)
        return {
          ...state,
          step: 'plan',
          current: result.next,
          lastDecision: result.decision,
        }
      }
      if (event.type === 'BACK') return { ...state, step: 'plan' }
      return state
    }
  }
}

/**
 * Where the body stage should zoom: the region the questions are about, or
 * null to show the whole body (the entry screen and the body map).
 */
export function focusOf(state: FlowState): BodySpot | null {
  if (state.step === 'entry' || state.step === 'map') return null
  return { regionId: state.regionId, side: state.side }
}
