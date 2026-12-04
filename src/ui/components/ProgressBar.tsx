// A bar in three parts, one per question step (safety, scope, irritability),
// each filled as far as that step has been answered. Screen readers skip it:
// "Step 1 of 4" and "Question 2 of 5" already say the same thing in words.
export function ProgressBar({ parts }: { parts: readonly number[] }) {
  return (
    <div className="progress-bar" aria-hidden="true">
      {parts.map((part, index) => (
        <span key={index} className="progress-part">
          <span
            className="progress-part-fill"
            style={{ width: `${Math.round(part * 100)}%` }}
          />
        </span>
      ))}
    </div>
  )
}
