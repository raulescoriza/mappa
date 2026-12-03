import type { Region } from '../domain/types'

function questions(count: number): string {
  return count === 1 ? '1 question' : `${count} questions`
}

// The "what comes next" line on the selection panel. The question counts come
// from the region, so a region with 2 red flags never promises 5.
export function nextStepsCopy(region: Region): string {
  const safety = region.redFlags.length
  const irritability = region.irritabilityQuestions.length
  return `Next: a ${safety}-question safety screen, then ${questions(irritability)} on how irritable it is. About 1 minute.`
}
