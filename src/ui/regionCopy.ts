import type { Region } from '../domain/types'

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
