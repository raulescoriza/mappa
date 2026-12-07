import { useContext } from 'react'
import type { ReactNode } from 'react'

import { RestartContext } from '../restart'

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
  const restart = useContext(RestartContext)
  return (
    <div className={`screen tone-${tone}`}>
      {(onBack !== undefined || restart !== null) && (
        <div className="screen-top">
          {onBack !== undefined && (
            <button type="button" className="btn-back" onClick={onBack}>
              ← Back
            </button>
          )}
          {restart !== null && (
            <button type="button" className="btn-restart" onClick={restart}>
              Start over
            </button>
          )}
        </div>
      )}
      {step !== undefined && <p className="eyebrow">Step {step} of 3</p>}
      {eyebrow !== undefined && <p className="eyebrow">{eyebrow}</p>}
      <h1 className="screen-title">{title}</h1>
      <div className="screen-body">{children}</div>
    </div>
  )
}
