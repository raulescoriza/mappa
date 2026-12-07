import { useState } from 'react'
import type { CSSProperties, KeyboardEvent } from 'react'
import { isRegisteredRegion } from '../../domain/regions'
import {
  BODY_VIEWBOX,
  shapeFor,
  shapesForView,
  sideMarkers,
  silhouette,
  zoomPoint,
} from '../bodyMap/shapes'
import type {
  BodyView,
  DotShape,
  PathShape,
  RegionId,
  RegionShape,
  RegionSide,
} from '../bodyMap/shapes'

const views: BodyView[] = ['front', 'back']

function labelPlacement(shape: RegionShape): {
  x: number
  y: number
  anchor: 'start' | 'middle' | 'end'
} {
  const { cx, cy } = shape.center
  if (shape.side === 'center')
    return { x: cx, y: cy - shape.hitR - 8, anchor: 'middle' }
  if (shape.side === 'right')
    return { x: cx - shape.hitR - 8, y: cy, anchor: 'end' }
  return { x: cx + shape.hitR + 8, y: cy, anchor: 'start' }
}

interface RegionProps {
  shape: RegionShape
  interactive: boolean
  enabled: boolean
  selected: boolean
  onSelect: (shape: RegionShape) => void
  onHover: (shape: RegionShape | null) => void
}

// A single interactive (or coming-soon) region: a transparent hit target that
// is at least 44 px at the rendered size, the visible shape, and a hover /
// focus label anchored to the body. When the map is not interactive, only the
// shape is drawn.
function RegionGlyph({
  shape,
  interactive,
  enabled,
  selected,
  onSelect,
  onHover,
}: RegionProps) {
  const { x, y, anchor } = labelPlacement(shape)
  const soon = !enabled
  const label = soon ? `${shape.name} – coming soon` : shape.label

  const hitProps = {
    className: 'region-hit',
    cx: shape.center.cx,
    cy: shape.center.cy,
    r: shape.hitR,
    role: 'button' as const,
    tabIndex: 0,
    'aria-label': label,
    'aria-pressed': enabled ? selected : undefined,
    'aria-disabled': soon ? true : undefined,
    onClick: () => onSelect(shape),
    onKeyDown: (event: KeyboardEvent) => {
      if (event.key === 'Enter' || event.key === ' ') {
        event.preventDefault()
        onSelect(shape)
      }
    },
    onMouseEnter: () => onHover(shape),
    onMouseLeave: () => onHover(null),
    onFocus: () => onHover(shape),
    onBlur: () => onHover(null),
  }

  return (
    <g
      className={`map-region map-region--${shape.kind}${soon ? ' is-soon' : ''}${
        selected ? ' is-selected' : ''
      }`}
    >
      {selected && (
        <circle
          className="region-glow"
          cx={shape.center.cx}
          cy={shape.center.cy}
          r={shape.hitR + 8}
        />
      )}
      {interactive && <circle {...hitProps} />}
      {shape.kind === 'path' ? (
        <path
          className="region-shape"
          d={(shape as PathShape).path}
          clipPath="url(#mappa-body-clip)"
        />
      ) : (
        <circle
          className="region-dot"
          cx={(shape as DotShape).center.cx}
          cy={(shape as DotShape).center.cy}
          r={(shape as DotShape).r}
        />
      )}
      <text className="region-label" x={x} y={y} textAnchor={anchor}>
        {label}
      </text>
    </g>
  )
}

type Spot = { regionId: string; side: RegionSide }

// The body map. On the map step it is interactive: regions can be tapped or
// focused, and the front / back toggle and the hint are shown. On the later
// steps it is a picture only (hidden from screen readers, since the panel
// names the region) and zooms to `focus`.
export function BodyMap({
  view,
  selected,
  focus = null,
  interactive = true,
  onToggleView,
  onSelect,
  onClear,
}: {
  view: BodyView
  selected: Spot | null
  focus?: Spot | null
  interactive?: boolean
  onToggleView: (view: BodyView) => void
  onSelect: (regionId: RegionId, side: RegionSide, label: string) => void
  onClear?: () => void
}) {
  const [hoveredId, setHoveredId] = useState<string | null>(null)

  const shapes = shapesForView(view)
  const hovered = shapes.find((shape) => shape.id === hoveredId) ?? null
  const hinted =
    hovered !== null && !isRegisteredRegion(hovered.regionId)
      ? `${hovered.name} – coming soon`
      : hovered !== null
        ? hovered.label
        : null

  const hint =
    hinted ??
    (selected !== null
      ? `${shapeFor(selected.regionId, selected.side)?.label ?? 'Region'} selected.`
      : 'Tap a region on the body.')

  // The zoom is pure CSS: the point to zoom to is passed as two custom
  // properties, and `.is-zoomed` turns the transform on.
  const shape =
    focus === null ? undefined : shapeFor(focus.regionId, focus.side)
  const point = shape === undefined ? undefined : zoomPoint(shape.center)
  const zoomStyle =
    point === undefined
      ? undefined
      : ({ '--zx': point.cx, '--zy': point.cy } as CSSProperties)

  function press(shape: RegionShape) {
    if (isRegisteredRegion(shape.regionId)) {
      onSelect(shape.regionId, shape.side, shape.label)
    }
  }

  return (
    <div className="map">
      {/* A tap next to the body, outside any region, clears the pick. */}
      <div
        className="map-stage"
        onClick={(event) => {
          const target = event.target as Element
          if (interactive && target.closest('.region-hit') === null) onClear?.()
        }}
      >
        <div className="map-svg-wrap">
          <svg
            className={`body-map${zoomStyle !== undefined ? ' is-zoomed' : ''}`}
            viewBox={BODY_VIEWBOX}
            role={interactive ? 'group' : undefined}
            aria-label={interactive ? 'Body map' : undefined}
            aria-hidden={interactive ? undefined : true}
          >
            <defs>
              <clipPath id="mappa-body-clip">
                <path d={silhouette.body} />
              </clipPath>
            </defs>

            <g className="map-zoom" style={zoomStyle}>
              <g className="map-silhouette">
                <path d={silhouette.body} />
                <ellipse
                  cx={silhouette.head.cx}
                  cy={silhouette.head.cy}
                  rx={silhouette.head.rx}
                  ry={silhouette.head.ry}
                />
              </g>

              {shapes.map((shape) => (
                <RegionGlyph
                  key={shape.id}
                  shape={shape}
                  interactive={interactive}
                  enabled={isRegisteredRegion(shape.regionId)}
                  selected={
                    selected !== null &&
                    selected.regionId === shape.regionId &&
                    selected.side === shape.side
                  }
                  onSelect={press}
                  onHover={(target) => setHoveredId(target?.id ?? null)}
                />
              ))}

              {sideMarkers(view).map((marker) => (
                <text
                  key={marker.text}
                  className="map-marker"
                  x={marker.x}
                  y={11}
                  textAnchor={marker.anchor}
                >
                  {marker.text}
                </text>
              ))}
            </g>

            {view === 'back' && (
              <text
                className="map-back-note"
                x="100"
                y="240"
                textAnchor="middle"
              >
                Back view coming soon
              </text>
            )}
          </svg>
        </div>

        {interactive && (
          <p className="visually-hidden" aria-live="polite">
            {hint}
          </p>
        )}
      </div>

      {interactive && (
        <div className="map-toggle" role="group" aria-label="Body view">
          {views.map((target) => (
            <button
              key={target}
              type="button"
              className={view === target ? 'on' : undefined}
              aria-pressed={view === target}
              onClick={() => onToggleView(target)}
            >
              {target === 'front' ? 'Front' : 'Back'}
            </button>
          ))}
        </div>
      )}
    </div>
  )
}
