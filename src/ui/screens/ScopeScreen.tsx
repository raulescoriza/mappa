import { Screen } from '../components/Screen'
import { StepQuestion } from '../components/StepQuestion'
import type { ExclusionAnswers, Region } from '../../domain/types'
import type { FlowEvent } from '../flow'
import { openingIndex } from '../stepper'
import { useStepper } from '../useStepper'

type Dispatch = (event: FlowEvent) => void

const yesNo = [
  { label: 'Yes', value: true },
  { label: 'No', value: false },
]

export function ScopeScreen({
  region,
  answers,
  dispatch,
}: {
  region: Region
  answers: ExclusionAnswers
  dispatch: Dispatch
}) {
  const questions = region.exclusions
  const { index, answered, back } = useStepper({
    count: questions.length,
    openAt: openingIndex(
      questions.map((question) => question.id),
      (id) => id in answers,
    ),
    onFinish: () => dispatch({ type: 'SUBMIT_STEP' }),
    onLeave: () => dispatch({ type: 'BACK' }),
  })
  const question = questions[index]

  return (
    <Screen title="A few more quick questions" step={2} onBack={back}>
      <StepQuestion
        key={question.id}
        label="Quick check"
        position={index + 1}
        total={questions.length}
        question={question.headline}
        details={question.details}
        options={yesNo}
        value={answers[question.id]}
        onAnswer={(value) => {
          dispatch({ type: 'ANSWER', questionId: question.id, value })
          answered()
        }}
      />
    </Screen>
  )
}
