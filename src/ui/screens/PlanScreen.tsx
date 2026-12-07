import { Chip } from '../components/Chip'
import { ExerciseCard } from '../components/ExerciseCard'
import { Screen } from '../components/Screen'
import type { CheckInDecision, LevelState, Region } from '../../domain/types'
import type { FlowEvent } from '../flow'

type Dispatch = (event: FlowEvent) => void

export function PlanScreen({
  region,
  regionLabel,
  current,
  lastDecision,
  dispatch,
}: {
  region: Region
  regionLabel: string
  current: LevelState
  lastDecision?: CheckInDecision
  dispatch: Dispatch
}) {
  const level = region.levels.find((entry) => entry.number === current.level)
  if (level === undefined) return null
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
  return (
    <Screen
      title={level.name}
      eyebrow={`Your plan · ${regionLabel}`}
      tone="decision"
      onBack={() => dispatch({ type: 'BACK' })}
    >
      <div className="chip-row">
        <Chip variant="primary">Level {current.level}</Chip>
        <Chip variant="neutral">{level.frequency}</Chip>
        {current.load === 'reduced' && (
          <Chip variant="accent">Reduced load</Chip>
        )}
      </div>
      {message !== undefined && (
        <p className={`plan-message tone-${messageTone}`}>{message}</p>
      )}
      {level.exercises.map((exercise) => (
        <ExerciseCard
          key={exercise.id}
          name={exercise.name}
          dosage={
            current.load === 'reduced' ? level.reducedLoad : exercise.dosage
          }
          cue={exercise.cue}
        />
      ))}
      <p className="plan-note">{region.planNote}</p>
    </Screen>
  )
}
