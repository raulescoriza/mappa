import { useEffect, useId, useRef } from 'react'

export interface AnswerOption<V> {
  label: string
  value: V
}

// One question on its own: a short label with "n of N" (for example
// "Safety check · 2 of 5", coloured by the step's tone), the question as a
// heading, its
// detail lines, and one large button per answer. Choosing an answer calls
// onAnswer; the screen decides what comes next. Focus moves to the question
// every time it changes, so keyboard and screen-reader users follow along.
export function StepQuestion<V>({
  label,
  position,
  total,
  question,
  details = [],
  options,
  value,
  onAnswer,
}: {
  label: string
  position: number
  total: number
  question: string
  details?: string[]
  options: AnswerOption<V>[]
  value?: V
  onAnswer: (value: V) => void
}) {
  const headingRef = useRef<HTMLHeadingElement>(null)
  const headingId = useId()
  const detailsId = useId()

  useEffect(() => {
    headingRef.current?.focus()
  }, [question])

  return (
    <section className="step-question">
      <p className="step-count">
        {label} · {position} of {total}
      </p>
      <h2
        className="step-heading"
        id={headingId}
        ref={headingRef}
        tabIndex={-1}
      >
        {question}
      </h2>
      {details.length > 0 && (
        <ul className="question-details" id={detailsId}>
          {details.map((detail) => (
            <li key={detail}>{detail}</li>
          ))}
        </ul>
      )}
      <div
        className={`answer-grid${options.length === 2 ? ' answer-grid--two' : ''}`}
        role="group"
        aria-labelledby={headingId}
        aria-describedby={details.length > 0 ? detailsId : undefined}
      >
        {options.map((option) => (
          <button
            key={option.label}
            type="button"
            className="answer-card"
            aria-pressed={value === option.value}
            onClick={() => onAnswer(option.value)}
          >
            {option.label}
          </button>
        ))}
      </div>
    </section>
  )
}
