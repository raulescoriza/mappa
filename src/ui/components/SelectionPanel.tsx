import { getRegion } from '../../domain/regions'
import type { RegionSide } from '../bodyMap/shapes'
import { nextStepsFacts } from '../regionCopy'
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
// then a card.
export function SelectionPanel({
  state,
  selected,
  onOpenList,
  onContinue,
  onClear,
}: {
  state: PanelState
  selected: PanelSelection | null
  onOpenList: () => void
  onContinue: () => void
  onClear: () => void
}) {
  return (
    <section className="panel" data-state={state}>
      {selected === null ? (
        <div className="panel-intro">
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
        <div className="panel-selected">
          <div className="panel-title-row">
            <h2 className="panel-title">{selected.label}</h2>
            <button type="button" className="btn-back" onClick={onClear}>
              Change
            </button>
          </div>
          <ul className="panel-facts" aria-label="What comes next">
            {nextStepsFacts(getRegion(selected.regionId)).map((fact) => (
              <li key={fact}>{fact}</li>
            ))}
          </ul>
          <PrimaryButton onClick={onContinue}>Continue</PrimaryButton>
        </div>
      )}
    </section>
  )
}
