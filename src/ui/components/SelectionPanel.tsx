import { useEffect, useRef } from 'react'

import type { RegionId, RegionSide } from '../bodyMap/shapes'
import { PrimaryButton } from './PrimaryButton'
import { RegionList, type SelectedRegion } from './RegionList'

// 'list' only happens from 768 px: the region list takes the panel's place.
// On a phone the list opens in a bottom sheet instead (RegionListDialog).
export type PanelState = 'empty' | 'selected' | 'list'

export interface PanelSelection {
  regionId: string
  side: RegionSide
  label: string
}

// The panel next to the body map. CSS places it: on a phone it only appears
// once a region is picked, as a compact sheet under the body; from 768 px it
// is a large heading with an arrow toward the body until a region is picked,
// then the same large heading with the region's name and Continue. "pick
// from a list" swaps the text for the region list in the same place. The
// `key` on each block makes React mount it again, so its fade-in replays
// when the text changes.
export function SelectionPanel({
  state,
  selected,
  onOpenList,
  onCloseList,
  onPick,
  onPreview,
  onContinue,
}: {
  state: PanelState
  selected: PanelSelection | null
  onOpenList: () => void
  onCloseList: () => void
  onPick: (regionId: RegionId, side: RegionSide) => void
  onPreview: (region: SelectedRegion) => void
  onContinue: () => void
}) {
  return (
    <section className="panel" data-state={state}>
      {state === 'list' ? (
        <InlineRegionList
          key="list"
          selected={selected}
          onPick={onPick}
          onPreview={onPreview}
          onClose={onCloseList}
        />
      ) : selected === null ? (
        <div className="panel-intro" key="intro">
          <h2 className="panel-title">Where does it hurt?</h2>
          <p className="panel-lede">
            {/* A hand-drawn arrow toward the body, like a tutorial hint.
                Decoration only: the sentence says the same thing. */}
            <svg
              className="coach-arrow"
              aria-hidden="true"
              width="195"
              height="90"
              viewBox="0 0 195 90"
            >
              <path d="M186 72 C 140 84, 70 70, 16 24" />
              <path d="M16 24 L 20 41 M16 24 L 33 28" />
            </svg>
            <strong>Tap a region on the body</strong>,<br />
            or{' '}
            <button type="button" className="map-picklist" onClick={onOpenList}>
              pick from a list
            </button>
            .
          </p>
        </div>
      ) : (
        <div className="panel-selected" key={selected.label}>
          <h2 className="panel-title">{selected.label}</h2>
          <p className="panel-lede">Ready for the assessment?</p>
          <div className="panel-next">
            <PrimaryButton onClick={onContinue}>Continue</PrimaryButton>
            <span className="panel-alt">
              or{' '}
              <button
                type="button"
                className="map-picklist"
                onClick={onOpenList}
              >
                pick another region
              </button>
            </span>
          </div>
        </div>
      )}
    </section>
  )
}

// The list inside the panel. When it appears, keyboard focus moves to its
// heading, so a keyboard or screen reader user starts reading from the top
// of the list instead of being left on a button that is gone.
function InlineRegionList({
  selected,
  onPick,
  onPreview,
  onClose,
}: {
  selected: SelectedRegion
  onPick: (regionId: RegionId, side: RegionSide) => void
  onPreview: (region: SelectedRegion) => void
  onClose: () => void
}) {
  const headingRef = useRef<HTMLHeadingElement>(null)

  useEffect(() => {
    headingRef.current?.focus()
  }, [])

  return (
    <div
      className="panel-list"
      role="region"
      aria-labelledby="panel-list-title"
    >
      <button type="button" className="panel-list-back" onClick={onClose}>
        <span aria-hidden="true">← </span>Back
      </button>
      <h2
        id="panel-list-title"
        className="panel-title"
        ref={headingRef}
        tabIndex={-1}
      >
        Pick a region
      </h2>
      <RegionList selected={selected} onSelect={onPick} onPreview={onPreview} />
    </div>
  )
}
