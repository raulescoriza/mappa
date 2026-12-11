import type { ReactNode } from 'react'

export type ScreenTone = 'step' | 'decision' | 'stop' | 'out'

export function Screen({
  title,
  step,
  eyebrow,
  tone = 'step',
  onBack,
  children,
}: {
  title: string
  step?: number
  eyebrow?: string
  tone?: ScreenTone
  onBack?: () => void
  children: ReactNode
}) {
  return (
    <div className={`screen tone-${tone}`}>
      {onBack !== undefined && (
        <div className="screen-top">
          <button type="button" className="btn-back" onClick={onBack}>
            ← Back
          </button>
        </div>
      )}
      {step !== undefined && <p className="eyebrow">Step {step} of 3</p>}
      {eyebrow !== undefined && <p className="eyebrow">{eyebrow}</p>}
      <h1 className="screen-title">{title}</h1>
      <div className="screen-body">{children}</div>
    </div>
  )
}
