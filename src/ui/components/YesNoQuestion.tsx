import { useId } from 'react'

const options = [
  { label: 'Yes', value: true },
  { label: 'No', value: false },
] as const

export function YesNoQuestion({
  question,
  details = [],
  value,
  onChange,
}: {
  question: string
  details?: string[]
  value?: boolean
  onChange: (value: boolean) => void
}) {
  const name = useId()
  const labelId = useId()
  const detailsId = useId()
  return (
    <fieldset
      className="card question"
      aria-labelledby={labelId}
      aria-describedby={details.length > 0 ? detailsId : undefined}
    >
      <p className="question-text" id={labelId}>
        {question}
      </p>
      {details.length > 0 && (
        <ul className="question-details" id={detailsId}>
          {details.map((detail) => (
            <li key={detail}>{detail}</li>
          ))}
        </ul>
      )}
      <div className="pill-row">
        {options.map((option) => (
          <label key={option.label} className="pill">
            <input
              type="radio"
              name={name}
              checked={value === option.value}
              onChange={() => onChange(option.value)}
            />
            <span>{option.label}</span>
          </label>
        ))}
      </div>
    </fieldset>
  )
}
