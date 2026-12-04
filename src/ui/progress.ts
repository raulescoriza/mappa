import { getRegion } from '../domain/regions'
import type { FlowState } from './flow'

/**
 * How far the person is through the three question steps (red flags, scope,
 * irritability), as one fraction per step from 0 to 1. The question panel
 * shows it as a bar in three parts. Null when there is nothing to show: on
 * the entry screen, the map, and the referral / out-of-scope outcomes.
 */
export function progressOf(state: FlowState): [number, number, number] | null {
  switch (state.step) {
    case 'entry':
    case 'map':
    case 'referral':
    case 'outOfScope':
      return null
    case 'plan':
    case 'checkIn':
      return [1, 1, 1]
  }

  const region = getRegion(state.regionId)
  const { answers } = state
  const redFlags = Object.keys(answers.redFlags).length / region.redFlags.length
  const scope = Object.keys(answers.scope).length / region.exclusions.length
  const irritability =
    answers.irritability.length / region.irritabilityQuestions.length

  if (state.step === 'redFlags') return [redFlags, 0, 0]
  if (state.step === 'scope') return [1, scope, 0]
  return [1, 1, irritability]
}
