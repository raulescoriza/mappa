import type { CheckInThresholds, Region } from '../domain/types'

// What comes after "Continue", as short facts shown as chips on the selection
// panel. The counts come from the region, so a region with 2 red flags never
// promises 5.
export function nextStepsFacts(region: Region): string[] {
  return [
    `${region.redFlags.length} safety ${region.redFlags.length === 1 ? 'question' : 'questions'}`,
    `${region.irritabilityQuestions.length} on irritability`,
    '~1 min',
  ]
}

// The pain rule above "Easier" and "Harder" in the exercise detail. The
// numbers come from the region's check-in thresholds, so the detail can never
// disagree with the check-in that moves the plan up or down.
export function painGuide({
  goodResponsePain,
  flarePain,
}: CheckInThresholds): string {
  return `Fine: up to ${goodResponsePain}/10, settled by the next morning. ${flarePain}/10 or more: make it easier.`
}
