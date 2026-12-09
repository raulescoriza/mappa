import { useEffect, useState } from 'react'
import { BodyMap } from '../components/BodyMap'
import { ConfirmDialog } from '../components/ConfirmDialog'
import { RegionListDialog } from '../components/RegionListDialog'
import { SelectionPanel, type PanelState } from '../components/SelectionPanel'
import { shapeFor } from '../bodyMap/shapes'
import type { BodyView, RegionSide } from '../bodyMap/shapes'
import { focusOf, type FlowEvent, type FlowState } from '../flow'
import { CASE_STUDY_URL } from '../links'
import { RestartContext } from '../restart'
import { StepPanel } from './StepPanel'

type Dispatch = (event: FlowEvent) => void

// The body stage: one layout for every step after the entry screen. The body
// stays on screen the whole time, so it never reloads between steps. On the
// map step it is interactive and the panel picks a region. On the later steps
// it zooms to that region and the panel holds the step.
//
// Layout is CSS only: < 768 px the panel is a bottom sheet over the body,
// >= 768 px it is a side panel next to it.
export function FlowStage({
  state,
  dispatch,
}: {
  state: FlowState
  dispatch: Dispatch
}) {
  // Screen-only state: which side of the body is shown, and whether the
  // region list is open. Neither changes the flow.
  const [view, setView] = useState<BodyView>('front')
  const [listOpen, setListOpen] = useState(false)
  const [confirmingRestart, setConfirmingRestart] = useState(false)

  const onMap = state.step === 'map'
  const picked = state.step === 'map' ? (state.picked ?? null) : null
  const focus = focusOf(state)

  const panelState: PanelState = picked !== null ? 'selected' : 'empty'

  // Escape clears the picked region, like tapping next to the body. The list
  // dialog handles its own Escape, so this only listens while it is closed.
  useEffect(() => {
    if (picked === null || listOpen) return
    function onKey(event: KeyboardEvent) {
      if (event.key === 'Escape') dispatch({ type: 'CLEAR_PICK' })
    }
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [picked, listOpen, dispatch])

  function pick(regionId: string, side: RegionSide) {
    dispatch({ type: 'PICK_REGION', regionId, side })
    setListOpen(false)
  }

  // Going back to the body map from any later step loses the answers, so it
  // is always confirmed first.
  function requestRestart() {
    setConfirmingRestart(true)
  }

  function restart() {
    setConfirmingRestart(false)
    dispatch({ type: 'RESTART' })
  }

  function toggleView(next: BodyView) {
    if (next === view) return
    setView(next)
    dispatch({ type: 'CLEAR_PICK' })
    setListOpen(false)
  }

  return (
    <div className={`map-shell${picked !== null ? ' has-pick' : ''}`}>
      <header className="map-topbar">
        {onMap ? (
          <span className="map-logo">Mappa</span>
        ) : (
          <button
            type="button"
            className="map-logo map-logo-button"
            onClick={requestRestart}
          >
            Mappa
          </button>
        )}
        <div className="map-topbar-right">
          <a
            className="map-casestudy"
            href={CASE_STUDY_URL}
            target="_blank"
            rel="noreferrer"
          >
            Case study ↗
          </a>
          <span className="map-demo-chip">Concept demo</span>
        </div>
      </header>

      <div className="map-main">
        <div className="map-column">
          {onMap && (
            <div className="map-intro">
              <h1 className="map-title">Where does it hurt?</h1>
              <p className="map-lede">
                Tap the body, or{' '}
                <button
                  type="button"
                  className="map-picklist"
                  onClick={() => setListOpen(true)}
                >
                  pick from a list
                </button>
              </p>
            </div>
          )}

          {focus !== null && (
            <p className="stage-caption">
              {shapeFor(focus.regionId, focus.side)?.label}
            </p>
          )}

          <BodyMap
            view={onMap ? view : 'front'}
            selected={onMap ? picked : focus}
            focus={focus}
            interactive={onMap}
            onToggleView={toggleView}
            onSelect={(regionId, side) => pick(regionId, side)}
            onClear={() => dispatch({ type: 'CLEAR_PICK' })}
          />
        </div>

        {onMap ? (
          <SelectionPanel
            state={panelState}
            selected={
              picked === null
                ? null
                : {
                    ...picked,
                    label:
                      shapeFor(picked.regionId, picked.side)?.label ??
                      picked.regionId,
                  }
            }
            onOpenList={() => setListOpen(true)}
            onContinue={() => {
              if (picked !== null)
                dispatch({ type: 'SELECT_REGION', ...picked })
            }}
            onClear={() => dispatch({ type: 'CLEAR_PICK' })}
          />
        ) : (
          <RestartContext.Provider
            value={
              // The outcome screens already end with their own "Start over".
              state.step === 'referral' || state.step === 'outOfScope'
                ? null
                : requestRestart
            }
          >
            <StepPanel state={state} dispatch={dispatch} />
          </RestartContext.Provider>
        )}
      </div>

      <RegionListDialog
        open={listOpen}
        selected={picked}
        onPick={pick}
        onClose={() => setListOpen(false)}
      />

      <ConfirmDialog
        open={confirmingRestart}
        title="Start over?"
        body="You'll go back to the body map and your answers will be lost."
        confirmLabel="Start over"
        cancelLabel="Keep going"
        onConfirm={restart}
        onCancel={() => setConfirmingRestart(false)}
      />

      <footer className="map-footer">
        Concept prototype · not for clinical use · no data is stored or sent
      </footer>
    </div>
  )
}
