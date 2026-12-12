import { useEffect, useId, useRef, useState, type KeyboardEvent } from 'react'

import type { Exercise } from '../../domain/types'
import { useMediaQuery, WIDE } from '../useMediaQuery'
import { ExerciseMedia } from './ExerciseMedia'

type Side = 'easier' | 'harder'

// The detail of one exercise. On a phone it is a full-screen page over the
// plan, with "← Your plan" to go back; on desktop it sits next to the list,
// where the body was, with "Close" at the top and Next in a bar at the bottom
// right. The stop line is never behind a tap: it is safety information.
//
// PlanScreen gives this component a `key` per exercise, so "Next" mounts a
// fresh one: it starts at the top, on "Easier", with the title focused.
export function ExerciseDetailPane({
  exercise,
  dosage,
  frequency,
  painGuide,
  stopLine,
  next,
  position,
  total,
  onNext,
  onClose,
}: {
  exercise: Exercise
  dosage: string
  frequency: string
  painGuide: string
  stopLine: string
  next?: Exercise
  position: number
  total: number
  onNext: () => void
  onClose: () => void
}) {
  const wide = useMediaQuery(WIDE)
  const title = useRef<HTMLHeadingElement>(null)
  const titleId = useId()
  const { detail } = exercise
  // Exercises still waiting for their clinical text show the cue as the only
  // step, so every card opens the same way.
  const steps = detail?.steps ?? [exercise.cue]

  // Move focus to the title, so a screen reader announces the new page and the
  // keyboard starts from the top of it.
  useEffect(() => {
    title.current?.focus()
  }, [])

  return (
    <section className="exercise-pane" aria-labelledby={titleId}>
      <div className="exercise-pane-scroll">
        <div className="exercise-pane-top">
          <button type="button" className="exercise-close" onClick={onClose}>
            <span className="on-phone">← Your plan</span>
            <span className="on-wide">Close ×</span>
          </button>
          {/* Phone: Next sits top right, level with the way back, so it
              never takes room at the bottom of the screen. Desktop: it goes
              in the bar at the bottom right (below). The last exercise has
              none: the way back is the way out. */}
          {!wide && next !== undefined && (
            <button
              type="button"
              className="exercise-next"
              aria-label={`Next: ${next.name}`}
              onClick={onNext}
            >
              Next →
            </button>
          )}
        </div>
        <h2 id={titleId} ref={title} tabIndex={-1} className="exercise-title">
          {exercise.name}
        </h2>
        <p className="exercise-pane-dosage">
          {dosage.replace(/\.$/, '')} · {frequency}
        </p>
        <div className="exercise-pane-media">
          <ExerciseMedia size="large" files={exercise.media} />
        </div>
        <div className="exercise-how">
          <h3 className="exercise-subhead">How to do it</h3>
          <ol className="exercise-list">
            {steps.map((step) => (
              <li key={step}>{step}</li>
            ))}
          </ol>
        </div>

        {detail !== undefined && (
          <div className="exercise-adjust">
            <h3 className="exercise-subhead">If it hurts, or it's too easy</h3>
            <p className="exercise-pain">{painGuide}</p>
            {wide ? (
              <div className="exercise-sides">
                <SideList title="Easier" items={detail.easier} />
                <SideList title="Harder" items={detail.harder} />
              </div>
            ) : (
              <SideTabs
                label={exercise.name}
                easier={detail.easier}
                harder={detail.harder}
              />
            )}
          </div>
        )}

        {detail !== undefined && (
          <p className="exercise-why">
            <strong>Why this exercise:</strong> {detail.why}
          </p>
        )}

        <p className="exercise-stop">
          <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true">
            <path
              d="M8 1.5 2.5 3.5v4c0 3.2 2.3 5.9 5.5 7 3.2-1.1 5.5-3.8 5.5-7v-4z"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.5"
            />
          </svg>
          <span>{stopLine}</span>
        </p>
      </div>
      {wide && (
        <div className="exercise-pane-foot">
          <p className="exercise-count">
            {position} of {total}
          </p>
          {next !== undefined && (
            <button type="button" className="exercise-next" onClick={onNext}>
              Next: {next.name} <span aria-hidden="true">→</span>
            </button>
          )}
        </div>
      )}
    </section>
  )
}

function SideList({ title, items }: { title: string; items: string[] }) {
  return (
    <div className="exercise-side">
      <h4 className="exercise-side-title">{title}</h4>
      <ul className="exercise-list">
        {items.map((item) => (
          <li key={item}>{item}</li>
        ))}
      </ul>
    </div>
  )
}

const SIDES: { id: Side; label: string }[] = [
  { id: 'easier', label: 'Easier' },
  { id: 'harder', label: 'Harder' },
]

// Phone: Easier and Harder as two tabs (WAI-ARIA tabs pattern), so the page
// stays short. The panel has its natural height: no empty space under the
// shorter list.
function SideTabs({
  label,
  easier,
  harder,
}: {
  label: string
  easier: string[]
  harder: string[]
}) {
  const [side, setSide] = useState<Side>('easier')
  const buttons = useRef<(HTMLButtonElement | null)[]>([])
  const id = useId()

  // Left / right arrows (and Home / End) move between the two tabs.
  function onKey(event: KeyboardEvent<HTMLButtonElement>, index: number) {
    const keys: Record<string, number> = {
      ArrowRight: (index + 1) % SIDES.length,
      ArrowLeft: (index + SIDES.length - 1) % SIDES.length,
      Home: 0,
      End: SIDES.length - 1,
    }
    const target = keys[event.key]
    if (target === undefined) return
    event.preventDefault()
    setSide(SIDES[target].id)
    buttons.current[target]?.focus()
  }

  return (
    <>
      <div className="exercise-tabs" role="tablist" aria-label={label}>
        {SIDES.map((entry, index) => (
          <button
            key={entry.id}
            ref={(button) => {
              buttons.current[index] = button
            }}
            type="button"
            role="tab"
            id={`${id}-tab-${entry.id}`}
            aria-selected={side === entry.id}
            aria-controls={`${id}-panel`}
            tabIndex={side === entry.id ? 0 : -1}
            className="exercise-tab"
            onClick={() => setSide(entry.id)}
            onKeyDown={(event) => onKey(event, index)}
          >
            {entry.label}
          </button>
        ))}
      </div>
      <div
        id={`${id}-panel`}
        role="tabpanel"
        aria-labelledby={`${id}-tab-${side}`}
        tabIndex={0}
        className="exercise-tab-panel"
      >
        <ul className="exercise-list">
          {(side === 'easier' ? easier : harder).map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>
      </div>
    </>
  )
}
