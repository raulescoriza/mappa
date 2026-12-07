import { getRegion } from '../../domain/regions'
import { shapeFor } from '../bodyMap/shapes'
import { ProgressBar } from '../components/ProgressBar'
import type { FlowEvent, FlowState } from '../flow'
import { progressOf } from '../progress'
import { CheckInScreen } from './CheckInScreen'
import { IrritabilityScreen } from './IrritabilityScreen'
import { OutOfScopeScreen } from './OutOfScopeScreen'
import { PlanScreen } from './PlanScreen'
import { RedFlagsScreen } from './RedFlagsScreen'
import { ReferralScreen } from './ReferralScreen'
import { ScopeScreen } from './ScopeScreen'

type Dispatch = (event: FlowEvent) => void

const prototypeNote = (
  <p className="app-footer">
    Concept prototype. Not intended to diagnose, and not a substitute for an
    assessment by a healthcare professional.
  </p>
)

// Every step after the body map: the questions, the outcome screens, the plan
// and the check-in. It sits in the panel next to (or over) the body stage.
// The `key` gives each step a fresh panel, so it opens scrolled to the top.
export function StepPanel({
  state,
  dispatch,
}: {
  state: FlowState
  dispatch: Dispatch
}) {
  if (state.step === 'entry' || state.step === 'map') return null
  const progress = progressOf(state)
  const asking =
    state.step === 'redFlags' ||
    state.step === 'scope' ||
    state.step === 'irritability'

  // The plan has two scrolling areas of its own (the list and the open
  // exercise), so it takes the place of the single scrolling body.
  if (state.step === 'plan')
    return (
      <section
        key={state.step}
        className="panel"
        data-state="step"
        data-step={state.step}
      >
        <PlanScreen
          region={getRegion(state.regionId)}
          regionLabel={
            shapeFor(state.regionId, state.side)?.label ?? state.regionId
          }
          current={state.current}
          lastDecision={state.lastDecision}
          footer={prototypeNote}
          dispatch={dispatch}
        />
      </section>
    )

  return (
    <section
      key={state.step}
      className="panel"
      data-state="step"
      data-step={state.step}
    >
      {asking && progress !== null && <ProgressBar parts={progress} />}
      {/* On the outcomes and the check-in this is the scrolling area, so the
          scrollbar and the fade stay inside the card's rounded corners. */}
      <div className="panel-body">
        {state.step === 'redFlags' && (
          <RedFlagsScreen
            region={getRegion(state.regionId)}
            answers={state.answers.redFlags}
            dispatch={dispatch}
          />
        )}
        {state.step === 'scope' && (
          <ScopeScreen
            region={getRegion(state.regionId)}
            answers={state.answers.scope}
            dispatch={dispatch}
          />
        )}
        {state.step === 'referral' && (
          <ReferralScreen flag={state.flag} dispatch={dispatch} />
        )}
        {state.step === 'outOfScope' && (
          <OutOfScopeScreen reason={state.reason} dispatch={dispatch} />
        )}
        {state.step === 'irritability' && (
          <IrritabilityScreen
            region={getRegion(state.regionId)}
            answers={state.answers.irritability}
            dispatch={dispatch}
          />
        )}
        {state.step === 'checkIn' && (
          <CheckInScreen
            region={getRegion(state.regionId)}
            current={state.current}
            dispatch={dispatch}
          />
        )}
        {!asking && prototypeNote}
      </div>
    </section>
  )
}
