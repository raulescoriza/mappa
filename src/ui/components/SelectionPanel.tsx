import type { RegionSide } from '../bodyMap/shapes'
import { PrimaryButton } from './PrimaryButton'

export type PanelState = 'empty' | 'selected'

export interface PanelSelection {
  regionId: string
  side: RegionSide
  label: string
}

// The panel next to the body map. CSS places it: on a phone it only appears
// once a region is picked, as a compact sheet under the body; from 768 px it
// is a large heading with an arrow toward the body until a region is picked,
// then the same large heading with the region's name and Continue. The
// `key` on each block makes React mount it again, so its fade-in replays
// when the text changes.
export function SelectionPanel({
  state,
  selected,
  onOpenList,
  onContinue,
}: {
  state: PanelState
  selected: PanelSelection | null
  onOpenList: () => void
  onContinue: () => void
}) {
  return (
    <section className="panel" data-state={state}>
      {selected === null ? (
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
