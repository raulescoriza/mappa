import type { CheckInThresholds } from '../domain/types'

// The pain rule above "Easier" and "Harder" in the exercise detail. The
// numbers come from the region's check-in thresholds, so the detail can never
// disagree with the check-in that moves the plan up or down.
export function painGuide({
  goodResponsePain,
  flarePain,
}: CheckInThresholds): string {
  return `Fine: up to ${goodResponsePain}/10, settled by the next morning. ${flarePain}/10 or more: make it easier.`
}
