import { Screen } from '../components/Screen'
import { StepQuestion } from '../components/StepQuestion'
import type { RedFlagAnswers, Region } from '../../domain/types'
import type { FlowEvent } from '../flow'
import { openingIndex } from '../stepper'
import { useStepper } from '../useStepper'

type Dispatch = (event: FlowEvent) => void

const yesNo = [
  { label: 'Yes', value: true },
  { label: 'No', value: false },
]

// Every red flag is asked, even after a "yes": the engine refers on the most
// urgent "yes", and the most urgent flag is not always the first one.
export function RedFlagsScreen({
  region,
  answers,
  dispatch,
}: {
  region: Region
  answers: RedFlagAnswers
  dispatch: Dispatch
}) {
  const flags = region.redFlags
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
        position={index + 1}
        total={flags.length}
        question={flag.headline}
        details={flag.details}
        options={yesNo}
        value={answers[flag.id]}
        onAnswer={(value) => {
          dispatch({ type: 'ANSWER', questionId: flag.id, value })
          answered()
        }}
      />
    </Screen>
  )
}
