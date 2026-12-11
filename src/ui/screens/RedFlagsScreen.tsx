import { Screen } from '../components/Screen'
import { StepQuestion } from '../components/StepQuestion'
import { redFlagsByUrgency } from '../../domain/engine'
import type { RedFlagAnswers, Region } from '../../domain/types'
import type { FlowEvent } from '../flow'
import { openingIndex } from '../stepper'
import { useStepper } from '../useStepper'

type Dispatch = (event: FlowEvent) => void

const yesNo = [
  { label: 'Yes', value: true },
  { label: 'No', value: false },
]

// The red flags are asked most urgent first, so the first "yes" is the most
// urgent one: the questions stop there and the referral is shown.
export function RedFlagsScreen({
  region,
  answers,
  dispatch,
}: {
  region: Region
  answers: RedFlagAnswers
  dispatch: Dispatch
}) {
  const flags = redFlagsByUrgency(region)
  const { index, answered, back } = useStepper({
    count: flags.length,
    openAt: openingIndex(
      flags.map((flag) => flag.id),
      (id) => id in answers,
    ),
    onFinish: () => dispatch({ type: 'SUBMIT_STEP' }),
    onLeave: () => dispatch({ type: 'BACK' }),
  })
  const flag = flags[index]

  return (
    <Screen
      title="First, a few safety questions"
      step={1}
      tone="stop"
      onBack={back}
    >
      <StepQuestion
        key={flag.id}
        label="Safety check"
        position={index + 1}
        total={flags.length}
        question={flag.headline}
        details={flag.details}
        options={yesNo}
        value={answers[flag.id]}
        onAnswer={(value) => {
          dispatch({ type: 'ANSWER', questionId: flag.id, value })
          answered(value)
        }}
      />
    </Screen>
  )
}
