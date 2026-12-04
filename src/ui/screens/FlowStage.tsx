import { useState } from 'react'
import { BodyMap } from '../components/BodyMap'
import { SelectionPanel, type PanelState } from '../components/SelectionPanel'
import { shapeFor } from '../bodyMap/shapes'
import type { BodyView, RegionSide } from '../bodyMap/shapes'
import { focusOf, type FlowEvent, type FlowState } from '../flow'
import { CASE_STUDY_URL } from '../links'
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
  // phone sheet shows the region list. Neither changes the flow.
  const [view, setView] = useState<BodyView>('front')
  const [listOpen, setListOpen] = useState(false)

  const onMap = state.step === 'map'
  const picked = state.step === 'map' ? (state.picked ?? null) : null
  const focus = focusOf(state)

  const panelState: PanelState =
    picked !== null ? 'selected' : listOpen ? 'list' : 'empty'

  function pick(regionId: string, side: RegionSide) {
    dispatch({ type: 'PICK_REGION', regionId, side })
    setListOpen(false)
  }

  function toggleView(next: BodyView) {
    if (next === view) return
    setView(next)
    dispatch({ type: 'CLEAR_PICK' })
    setListOpen(false)
  }

  return (
    <div className="map-shell">
      <header className="map-topbar">
        <span className="map-logo">Mappa</span>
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
              <p className="map-lede">Tap a region on the body</p>
              <button
                type="button"
                className="map-picklist"
                onClick={() => setListOpen(true)}
              >
                Pick from a list →
              </button>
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
            onPick={pick}
            onContinue={() => {
              if (picked !== null)
                dispatch({ type: 'SELECT_REGION', ...picked })
            }}
            onClear={() => dispatch({ type: 'CLEAR_PICK' })}
          />
        ) : (
          <StepPanel state={state} dispatch={dispatch} />
        )}
      </div>

      <footer className="map-footer">
        Concept prototype · not for clinical use · no data is stored or sent
      </footer>
    </div>
  )
}
