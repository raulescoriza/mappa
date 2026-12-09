import { isRegisteredRegion } from '../../domain/regions'
import { regionList } from '../bodyMap/shapes'
import type { RegionId, RegionSide } from '../bodyMap/shapes'

export type SelectedRegion = { regionId: string; side: RegionSide } | null

function sideName(name: string, side: RegionSide): string {
  if (side === 'right') return `Right ${name.toLowerCase()}`
  if (side === 'left') return `Left ${name.toLowerCase()}`
  return name
}

function sideButtonText(side: RegionSide): string {
  if (side === 'right') return 'Right'
  if (side === 'left') return 'Left'
  return 'Choose'
}

// The accessible alternative to the body map: every region, head to toe, one
// row each. An available region has one small button per side ("Right",
// "Left"; the screen reader hears "Right shoulder"). Coming-soon regions are
// muted and not clickable. Availability is decided by the region registry.
//
// onPreview fires while the pointer or the keyboard focus is on a button, so
// the body map can light up that spot; null when it leaves.
export function RegionList({
  selected,
  onSelect,
  onPreview,
}: {
  selected: SelectedRegion
  onSelect: (regionId: RegionId, side: RegionSide) => void
  onPreview?: (region: SelectedRegion) => void
}) {
  return (
    <ul className="region-list" role="list">
      {regionList.map((item) => {
        if (!isRegisteredRegion(item.regionId)) {
          return (
            <li key={item.regionId} className="region-list-item is-soon">
              <span className="region-list-name">{item.name}</span>
              <span className="region-list-soon">Coming soon</span>
            </li>
          )
        }

        return (
          <li key={item.regionId} className="region-list-item is-available">
            <span className="region-list-name">{item.name}</span>
            <span
              className="region-list-sides"
              role="group"
              aria-label={item.name}
            >
              {item.sides.map((side) => {
                const isSelected =
                  selected !== null &&
                  selected.regionId === item.regionId &&
                  selected.side === side
                const preview = { regionId: item.regionId, side }
                return (
                  <button
                    key={side}
                    type="button"
                    className={`region-list-side${isSelected ? ' is-selected' : ''}`}
                    aria-label={sideName(item.name, side)}
                    aria-pressed={isSelected}
                    onClick={() => onSelect(item.regionId, side)}
                    onMouseEnter={() => onPreview?.(preview)}
                    onMouseLeave={() => onPreview?.(null)}
                    onFocus={() => onPreview?.(preview)}
                    onBlur={() => onPreview?.(null)}
                  >
                    {sideButtonText(side)}
                  </button>
                )
              })}
            </span>
          </li>
        )
      })}
    </ul>
  )
}
