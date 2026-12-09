import { useEffect, useRef } from 'react'

import type { RegionId, RegionSide } from '../bodyMap/shapes'
import { RegionList, type SelectedRegion } from './RegionList'

// The region list in a modal: a bottom sheet on a phone, a centred box from
// 768 px. The native <dialog> keeps focus inside, closes with Escape and
// makes the page behind it unreachable while it is open.
//
// A tap on the dimmed page around it closes it too. The browser reports that
// tap as a click on the <dialog> itself, so all the content sits in an inner
// box that fills the dialog: a click whose target is the <dialog> element can
// only come from outside that box.
export function RegionListDialog({
  open,
  selected,
  onPick,
  onClose,
}: {
  open: boolean
  selected: SelectedRegion
  onPick: (regionId: RegionId, side: RegionSide) => void
  onClose: () => void
}) {
  const ref = useRef<HTMLDialogElement>(null)

  useEffect(() => {
    const dialog = ref.current
    if (dialog === null) return
    if (open && !dialog.open) dialog.showModal()
    if (!open && dialog.open) dialog.close()
  }, [open])

  return (
    <dialog
      ref={ref}
      className="list-dialog"
      aria-labelledby="list-dialog-title"
      onClose={onClose}
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose()
      }}
    >
      <div className="list-dialog-body">
        <div className="list-dialog-head">
          <h2 id="list-dialog-title" className="panel-title">
            Pick a region
          </h2>
          <button type="button" className="btn-back" onClick={onClose}>
            Close
          </button>
        </div>
        <RegionList selected={selected} onSelect={onPick} />
      </div>
    </dialog>
  )
}
