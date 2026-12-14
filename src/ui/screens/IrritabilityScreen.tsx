import { Screen } from '../components/Screen'
import { StepQuestion } from '../components/StepQuestion'
import type { IrritabilityAnswer, Region } from '../../domain/types'
import type { FlowEvent } from '../flow'
import { openingIndex } from '../stepper'
import { useStepper } from '../useStepper'
import { withViewTransition } from '../viewTransition'

type Dispatch = (event: FlowEvent) => void

export function IrritabilityScreen({
  region,
  answers,
  dispatch,
}: {
  region: Region
  answers: IrritabilityAnswer[]
  dispatch: Dispatch
}) {
  const questions = region.irritabilityQuestions
  const answerFor = (id: string) =>
    answers.find((answer) => answer.questionId === id)?.label
  const { index, answered, back } = useStepper({
    count: questions.length,
    openAt: openingIndex(
      questions.map((question) => question.id),
      (id) => answerFor(id) !== undefined,
    ),
    // The last answer leads to the plan: the question card leaves and the
    // plan card comes in (styles/transitions.css, "toPlan").
    onFinish: () =>
      withViewTransition('toPlan', () => dispatch({ type: 'SUBMIT_STEP' })),
    onLeave: () => dispatch({ type: 'BACK' }),
  })
  const question = questions[index]

  return (
    <Screen
      title={region.irritabilityTitle}
      step={3}
      tone="decision"
      onBack={back}
    >
      <StepQuestion
        key={question.id}
        label="Your pain"
        position={index + 1}
        total={questions.length}
        question={question.question}
        options={question.options.map((option) => ({
          label: option.label,
          value: option.label,
        }))}
        value={answerFor(question.id)}
        onAnswer={(label) => {
          dispatch({ type: 'ANSWER', questionId: question.id, value: label })
          answered()
        }}
      />
    </Screen>
  )
}
