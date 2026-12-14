import { forwardRef } from 'react'

import type { ExerciseMediaFiles } from '../../domain/types'
import { ExerciseMedia } from './ExerciseMedia'

// One exercise in the plan list: the whole card is a single button that opens
// its detail. The cue line only shows on desktop while no detail is open
// (styles/plan.css); on a phone the list stays short and the detail has the text.
export const ExerciseListItem = forwardRef<
  HTMLButtonElement,
  {
    name: string
    dosage: string
    cue: string
    media?: ExerciseMediaFiles
    current: boolean
    onOpen: () => void
  }
>(function ExerciseListItem(
  { name, dosage, cue, media, current, onOpen },
  ref,
) {
  return (
    <li>
      <button
        ref={ref}
        type="button"
        className="exercise-item"
        aria-current={current ? 'true' : undefined}
        onClick={onOpen}
      >
        <ExerciseMedia size="thumb" files={media} />
        <span className="exercise-item-text">
          <span className="exercise-name">{name}</span>
          <span className="exercise-dosage">{dosage}</span>
          <span className="exercise-cue">{cue}</span>
        </span>
        <span className="exercise-chevron" aria-hidden="true">
          ›
        </span>
      </button>
    </li>
  )
})
