import { useEffect, useRef, useState } from 'react'

import { isLastQuestion } from './stepper'

// How long the chosen answer stays highlighted before the next question.
const ADVANCE_DELAY_MS = 220

/**
 * The index of the current question inside one step, plus the two moves:
 * `answered()` (go to the next question, or finish the step after the last
 * one, or straight away with `answered(true)`) and `back()` (previous question, or leave the step from the first).
 */
export function useStepper({
  count,
  openAt,
  onFinish,
  onLeave,
}: {
  count: number
  openAt: number
  onFinish: () => void
  onLeave: () => void
}) {
  const [index, setIndex] = useState(openAt)
  const timer = useRef<number | undefined>(undefined)

  useEffect(() => () => window.clearTimeout(timer.current), [])

  function answered(finishStep = false) {
    window.clearTimeout(timer.current)
    timer.current = window.setTimeout(() => {
      if (finishStep || isLastQuestion(index, count)) onFinish()
      else setIndex(index + 1)
    }, ADVANCE_DELAY_MS)
  }

  function back() {
    window.clearTimeout(timer.current)
    if (index > 0) setIndex(index - 1)
    else onLeave()
  }

  return { index, answered, back }
}
