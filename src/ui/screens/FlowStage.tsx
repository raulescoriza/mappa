import { useEffect, useState } from 'react'
import { BodyMap } from '../components/BodyMap'
import { ConfirmDialog } from '../components/ConfirmDialog'
import { RegionListDialog } from '../components/RegionListDialog'
import { SelectionPanel, type PanelState } from '../components/SelectionPanel'
import { isOnView, shapeFor, viewOf } from '../bodyMap/shapes'
import type { BodyView, RegionSide } from '../bodyMap/shapes'
import { focusOf, type FlowEvent, type FlowState } from '../flow'
import { CASE_STUDY_URL } from '../links'
import { useMediaQuery, WIDE } from '../useMediaQuery'
import type { SelectedRegion } from '../components/RegionList'
import { withViewTransition, type TransitionKind } from '../viewTransition'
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
  // The list option under the pointer, lit on the body without picking it.
  const [preview, setPreview] = useState<SelectedRegion>(null)
  // From 768 px the list opens inside the panel; on a phone, in a sheet.
  const wide = useMediaQuery(WIDE)
  const inlineList = listOpen && wide
  // While the phone sheet is open, the body shows only the side marked in
  // the sheet: the picked region until another side is tapped, so two spots
  // are never lit at once, and the body zooms to it.
  const sheetOpen = listOpen && !wide
  const [confirmingRestart, setConfirmingRestart] = useState(false)
  // A click on the body during the later steps also asks to start over. If
  // it landed on an available region, the map comes back with that region
  // picked (still waiting for Continue); otherwise with nothing picked.
  const [restartPick, setRestartPick] = useState<SelectedRegion>(null)

  const onMap = state.step === 'map'
  const asking =
    state.step === 'redFlags' ||
    state.step === 'scope' ||
    state.step === 'irritability'
  const canRestart =
    !onMap && state.step !== 'referral' && state.step !== 'outOfScope'
  const picked = state.step === 'map' ? (state.picked ?? null) : null
  const focus = focusOf(state)
  const sheetSpot = sheetOpen ? (preview ?? picked) : null

  const panelState: PanelState = inlineList
    ? 'list'
    : picked !== null
      ? 'selected'
      : 'empty'

  // Escape closes the list in the panel, or else clears the picked region,
  // like tapping next to the body. The phone's list sheet handles its own
  // Escape, so nothing listens while it is open.
  useEffect(() => {
    if (sheetOpen) return
    if (!inlineList && picked === null) return
    function onKey(event: KeyboardEvent) {
      if (event.key !== 'Escape') return
      if (inlineList) {
        setListOpen(false)
        setPreview(null)
      } else if (wide) dispatch({ type: 'CLEAR_PICK' })
      else withViewTransition('unpick', () => dispatch({ type: 'CLEAR_PICK' }))
    }
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [picked, sheetOpen, inlineList, wide, dispatch])

  // Phone: picking a region, clearing it, and opening or closing the list
  // sheet move several things at once (the body grows or shrinks, a sheet
  // slides, the title steps aside), so they run as a view transition
  // (styles/transitions.css). From 768 px the panel has its own fade.
  function animate(kind: TransitionKind, update: () => void) {
    if (wide) update()
    else withViewTransition(kind, update)
  }

  function clearPick() {
    if (picked === null) return
    animate('unpick', () => dispatch({ type: 'CLEAR_PICK' }))
  }

  function openList() {
    animate('sheetOpen', () => setListOpen(true))
  }

  function closeSheet() {
    animate('sheetClose', closeList)
  }

  function closeList() {
    setListOpen(false)
    setPreview(null)
  }

  // A region picked from the list may not be on the view shown (the neck and
  // the lower back are only on the back view): then the body turns so the
  // picked spot is on screen.
  function pick(regionId: string, side: RegionSide) {
    animate('pick', () => {
      dispatch({ type: 'PICK_REGION', regionId, side })
      if (!isOnView(regionId, side, view)) setView(viewOf(regionId, side))
      closeList()
    })
  }

  // Phone list sheet: a tapped side lights its spot on the body above the
  // sheet, turning the body round first if the spot is on the other view.
  function previewFromSheet(region: SelectedRegion) {
    setPreview(region)
    if (region !== null && !isOnView(region.regionId, region.side, view))
      setView(viewOf(region.regionId, region.side))
  }

  // Phone list sheet: "Continue with ..." starts the questions at once. The
  // view is kept on the region's side for when Back returns to the map.
  function startFromSheet(regionId: string, side: RegionSide) {
    setView(viewOf(regionId, side))
    closeList()
    dispatch({ type: 'SELECT_REGION', regionId, side })
  }

  // Going back to the body map from any later step loses the answers, so it
  // is always confirmed first.
  function requestRestart(then: SelectedRegion = null) {
    setRestartPick(then)
    setConfirmingRestart(true)
  }

  function restart() {
    setConfirmingRestart(false)
    dispatch({ type: 'RESTART' })
    if (restartPick !== null) {
      dispatch({ type: 'PICK_REGION', ...restartPick })
      setView(viewOf(restartPick.regionId, restartPick.side))
    }
    setRestartPick(null)
  }

  // Turning the body round is looking, not changing one's mind: the picked
  // region stays picked (and Continue still works) even when it is on the
  // other side. A tap next to the body, Escape or another pick change it.
  function toggleView(next: BodyView) {
    if (next === view) return
    setView(next)
    closeList()
  }

  return (
    <div
      className={`map-shell${picked !== null ? ' has-pick' : ''}${
        sheetOpen ? ' has-sheet' : ''
      }`}
    >
      <header className="map-topbar">
        {onMap ? (
          <span className="map-logo">Mappa</span>
        ) : (
          <button
            type="button"
            className="map-logo map-logo-button"
            onClick={() => requestRestart()}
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
          {/* "Start over" is about the whole demo, not one step, so it sits
              in the top bar, in place of the demo chip. The outcome screens
              end with their own "Start over", and the map has nothing to
              start over. */}
          {canRestart ? (
            <button
              type="button"
              className="map-restart"
              onClick={() => requestRestart()}
            >
              Start over
            </button>
          ) : (
            <span className="map-demo-chip">Concept demo</span>
          )}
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
                  onClick={openList}
                >
                  pick from a list
                </button>
              </p>
            </div>
          )}

          {/* Phone: the region name sits over the body. From 768 px it
              moves next to the card (stage-heading, below), so the body's
              column keeps one height on every step and never re-zooms. */}
          {focus !== null && !wide && (
            <p className="stage-caption">
              {shapeFor(focus.regionId, focus.side)?.label}
            </p>
          )}

          <BodyMap
            view={
              onMap
                ? view
                : focus !== null
                  ? viewOf(focus.regionId, focus.side)
                  : 'front'
            }
            selected={onMap ? (sheetOpen ? null : picked) : focus}
            preview={onMap ? (sheetOpen ? sheetSpot : preview) : null}
            // Phone list sheet: the body zooms gently to the side marked in
            // the sheet. The questions then zoom further into the same spot.
            focus={onMap ? sheetSpot : focus}
            zoom={onMap ? 'preview' : 'step'}
            interactive={onMap}
            onToggleView={toggleView}
            onSelect={(regionId, side) => pick(regionId, side)}
            onClear={clearPick}
            // From 768 px the body stays big next to the questions and the
            // plan, and invites a click: it asks to start over. On a phone
            // the sheet covers most of it, and a stray tap would interrupt.
            onPictureClick={
              wide && canRestart ? (spot) => requestRestart(spot) : undefined
            }
          />
        </div>

        {/* >= 768 px, during the questions: the region name as the page
            heading, on the right, just above the card. */}
        {wide && asking && focus !== null && (
          <div className="stage-heading">
            <p className="stage-heading-eyebrow">Your assessment</p>
            <p className="stage-heading-title">
              {shapeFor(focus.regionId, focus.side)?.label}
            </p>
          </div>
        )}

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
            onOpenList={openList}
            onCloseList={closeList}
            onPick={pick}
            onPreview={setPreview}
            onContinue={() => {
              if (picked !== null)
                dispatch({ type: 'SELECT_REGION', ...picked })
            }}
          />
        ) : (
          <StepPanel state={state} dispatch={dispatch} />
        )}
      </div>

      <RegionListDialog
        open={sheetOpen}
        selected={picked}
        onPreview={previewFromSheet}
        onConfirm={startFromSheet}
        onClose={closeSheet}
      />

      <ConfirmDialog
        open={confirmingRestart}
        title="Start over?"
        body={
          restartPick === null
            ? "You'll go back to the body map and your answers will be lost."
            : `You'll go back to the body map with ${
                shapeFor(restartPick.regionId, restartPick.side)?.label ??
                'that region'
              } picked, and your answers will be lost.`
        }
        confirmLabel="Start over"
        cancelLabel="Keep going"
        onConfirm={restart}
        onCancel={() => {
          setConfirmingRestart(false)
          setRestartPick(null)
        }}
      />

      <footer className="map-footer">
        Concept prototype · not for clinical use · no data is stored or sent
      </footer>
    </div>
  )
}
