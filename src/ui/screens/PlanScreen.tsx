import { useEffect, useRef, useState, type ReactNode } from 'react'

import { Chip } from '../components/Chip'
import { ExerciseDetailPane } from '../components/ExerciseDetailPane'
import { ExerciseListItem } from '../components/ExerciseListItem'
import { Screen } from '../components/Screen'
import type { CheckInDecision, LevelState, Region } from '../../domain/types'
import type { FlowEvent } from '../flow'
import { painGuide } from '../regionCopy'
import { withViewTransition } from '../viewTransition'

type Dispatch = (event: FlowEvent) => void

// The plan: a list of exercises, and the detail of the one that is open.
// Which exercise is open is screen-only state (useState), like the open
// region list on the body map: it changes nothing in the flow, so it stays out
// of the reducer.
//
// Layout (styles/plan.css): on a phone the detail is a full-screen page over the list.
// On desktop the list moves to the left, where the body was, and the detail
// takes the right.
export function PlanScreen({
  region,
  regionLabel,
  current,
  lastDecision,
  footer,
  dispatch,
}: {
  region: Region
  regionLabel: string
  current: LevelState
  lastDecision?: CheckInDecision
  footer: ReactNode
  dispatch: Dispatch
}) {
  const [openId, setOpenId] = useState<string | null>(null)
  // The list buttons, by exercise id, to give focus back on close.
  const items = useRef(new Map<string, HTMLButtonElement>())

  const level = region.levels.find((entry) => entry.number === current.level)
  const exercises = level?.exercises ?? []
  const openIndex = exercises.findIndex((exercise) => exercise.id === openId)
  const open = openIndex === -1 ? undefined : exercises[openIndex]

  // The list button to focus once the detail has closed. It is focused after
  // the render, because on a phone the list is hidden while a detail is open.
  const returnTo = useRef<string | null>(null)

  // Every change of the open exercise is animated (styles/transitions.css, "View
  // transitions"): opening and closing move the cards, Next cross-fades.
  function openExercise(id: string) {
    withViewTransition(openId === null ? 'open' : 'next', () => setOpenId(id))
  }

  function close() {
    returnTo.current = openId
    withViewTransition('close', () => setOpenId(null))
  }

  useEffect(() => {
    if (openId !== null || returnTo.current === null) return
    items.current.get(returnTo.current)?.focus()
    returnTo.current = null
  }, [openId])

  // Escape closes the detail, unless a dialog (Start over?) is open: then the
  // Escape belongs to the dialog.
  useEffect(() => {
    if (openId === null) return
    function onKey(event: KeyboardEvent) {
      if (event.key !== 'Escape') return
      if (document.querySelector('dialog[open]') !== null) return
      returnTo.current = openId
      withViewTransition('close', () => setOpenId(null))
    }
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [openId])

  if (level === undefined) return null
  const dosageOf = (normal: string) =>
    current.load === 'reduced' ? level.reducedLoad : normal
  const message =
    lastDecision === undefined
      ? undefined
      : region.checkInMessages[lastDecision]
  const messageTone =
    lastDecision === 'up' || lastDecision === 'restoreLoad'
      ? 'primary'
      : lastDecision === 'reduceLoad' || lastDecision === 'down'
        ? 'accent'
        : 'neutral'
  const next = open === undefined ? undefined : exercises[openIndex + 1]

  return (
    <div className={`plan${open !== undefined ? ' has-detail' : ''}`}>
      <div className="plan-list">
        <div className="plan-list-scroll panel-scroll">
          <Screen
            title={level.name}
            eyebrow={`Your plan · ${regionLabel}`}
            tone="decision"
            // Back to the last question: the reverse of the move into the
            // plan (styles/transitions.css, "fromPlan").
            onBack={() =>
              withViewTransition('fromPlan', () => dispatch({ type: 'BACK' }))
            }
          >
            {/* Only a change of load is worth a chip here; the level and how
                often go on each exercise instead. */}
            {current.load === 'reduced' && (
              <div className="chip-row">
                <Chip variant="accent">Reduced load</Chip>
              </div>
            )}
            {message !== undefined && (
              <p className={`plan-message tone-${messageTone}`}>{message}</p>
            )}
            <ul className="exercise-items">
              {exercises.map((exercise) => (
                <ExerciseListItem
                  key={exercise.id}
                  ref={(button) => {
                    if (button === null) items.current.delete(exercise.id)
                    else items.current.set(exercise.id, button)
                  }}
                  name={exercise.name}
                  dosage={`${dosageOf(exercise.dosage).replace(/\.$/, '')} · ${level.frequency}`}
                  cue={exercise.cue}
                  media={exercise.media}
                  current={exercise.id === openId}
                  onOpen={() => openExercise(exercise.id)}
                />
              ))}
            </ul>
          </Screen>
          {footer}
        </div>
      </div>

      {open !== undefined && (
        <ExerciseDetailPane
          key={open.id}
          exercise={open}
          dosage={dosageOf(open.dosage)}
          frequency={level.frequency}
          painGuide={painGuide(region.checkInThresholds)}
          stopLine={region.exerciseStopLine}
          next={next}
          position={openIndex + 1}
          total={exercises.length}
          onNext={() => {
            if (next !== undefined) openExercise(next.id)
          }}
          onClose={close}
        />
      )}
    </div>
  )
}
