import { useLayoutEffect, useRef, useState, type PointerEvent } from 'react'

import { shapeFor, type RegionId, type RegionSide } from '../bodyMap/shapes'
import { RegionList, type SelectedRegion } from './RegionList'

// How far (px) the sheet must be dragged down before letting go closes it.
const DRAG_TO_CLOSE = 80

// The region list on a phone: a bottom sheet over the body map. The native
// <dialog> keeps focus inside, closes with Escape and makes the page behind
// it unreachable while it is open.
//
// A tap on a side does not pick it straight away: it marks the button and
// lights the spot on the body above the sheet (onPreview). Only "Continue
// with ..." starts the questions (onConfirm), so a wrong tap costs nothing.
//
// Three ways out without choosing: the round ×, a tap on the dimmed page
// around the sheet, or dragging the sheet down by its top part. The browser
// reports the tap outside as a click on the <dialog> itself, so all the
// content sits in an inner box that fills the dialog: a click whose target
// is the <dialog> element can only come from outside that box.
export function RegionListDialog({
  open,
  selected,
  onPreview,
  onConfirm,
  onClose,
}: {
  open: boolean
  selected: SelectedRegion
  onPreview: (region: SelectedRegion) => void
  onConfirm: (regionId: string, side: RegionSide) => void
  onClose: () => void
}) {
  const ref = useRef<HTMLDialogElement>(null)
  const titleRef = useRef<HTMLHeadingElement>(null)
  // The side tapped in the sheet, not picked yet.
  const [choice, setChoice] = useState<SelectedRegion>(null)
  // Drag to close: where the finger went down, and how far down it is now.
  const dragStart = useRef<number | null>(null)
  const [dragY, setDragY] = useState(0)

  // A layout effect, so the sheet opens and closes in the same commit as
  // the state change: the view transition that slides it in or out takes
  // its "after" picture right then (FlowStage, "sheetOpen" / "sheetClose").
  useLayoutEffect(() => {
    const dialog = ref.current
    if (dialog === null) return
    if (open && !dialog.open) {
      // Each time it opens, it starts from the region already picked on the
      // map, if there is one.
      setChoice(selected)
      setDragY(0)
      dialog.showModal()
      // showModal() puts the focus on the first button, the ×, and iOS then
      // draws a focus box around it. The title takes the focus instead: a
      // screen reader starts by reading what the sheet is.
      titleRef.current?.focus()
    }
    if (!open && dialog.open) dialog.close()
    // Only opening and closing matter here, not a new `selected`.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open])

  function choose(regionId: RegionId, side: RegionSide) {
    const region = { regionId, side }
    setChoice(region)
    onPreview(region)
  }

  function startDrag(event: PointerEvent<HTMLDivElement>) {
    // The × is a button: a tap on it must stay a tap.
    if ((event.target as Element).closest('button') !== null) return
    dragStart.current = event.clientY
    event.currentTarget.setPointerCapture(event.pointerId)
  }

  function moveDrag(event: PointerEvent<HTMLDivElement>) {
    if (dragStart.current === null) return
    setDragY(Math.max(0, event.clientY - dragStart.current))
  }

  function endDrag() {
    if (dragStart.current === null) return
    dragStart.current = null
    const close = dragY > DRAG_TO_CLOSE
    setDragY(0)
    if (close) onClose()
  }

  const label =
    choice === null ? undefined : shapeFor(choice.regionId, choice.side)?.label

  return (
    <dialog
      ref={ref}
      className={`list-dialog${dragY > 0 ? ' is-dragging' : ''}`}
      style={dragY > 0 ? { transform: `translateY(${dragY}px)` } : undefined}
      aria-labelledby="list-dialog-title"
      // The "close" event also fires when this component closes the sheet
      // itself (open turned false); only a close the page did not ask for
      // is reported, or a second transition would cut the slide down short.
      onClose={() => {
        if (open) onClose()
      }}
      // Escape: the browser would close the sheet at once, before the slide
      // down could start. It is closed through onClose instead, like the ×.
      onCancel={(event) => {
        event.preventDefault()
        onClose()
      }}
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose()
      }}
    >
      <div className="list-dialog-body">
        <div
          className="list-dialog-grab"
          onPointerDown={startDrag}
          onPointerMove={moveDrag}
          onPointerUp={endDrag}
          onPointerCancel={endDrag}
        >
          <span className="list-dialog-grabber" aria-hidden="true" />
          <div className="list-dialog-head">
            <h2
              id="list-dialog-title"
              className="panel-title"
              ref={titleRef}
              tabIndex={-1}
            >
              Pick a region
            </h2>
            <button
              type="button"
              className="sheet-close"
              aria-label="Close"
              onClick={onClose}
            >
              <svg
                width="14"
                height="14"
                viewBox="0 0 14 14"
                aria-hidden="true"
              >
                <path
                  d="M2 2l10 10M12 2L2 12"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                />
              </svg>
            </button>
          </div>
        </div>
        <RegionList selected={choice} onSelect={choose} />
        {choice !== null && label !== undefined && (
          <div className="list-dialog-foot">
            <button
              type="button"
              className="btn-primary"
              onClick={() => onConfirm(choice.regionId, choice.side)}
            >
              Continue with {label.toLowerCase()}
            </button>
          </div>
        )}
      </div>
    </dialog>
  )
}
