import { useState } from 'react'
import type { CSSProperties, KeyboardEvent } from 'react'
import bodyBack from '../../assets/body-back.webp'
import bodyFront from '../../assets/body-front.webp'
import { isRegisteredRegion } from '../../domain/regions'
import {
  BODY_HEIGHT,
  BODY_VIEWBOX,
  BODY_WIDTH,
  shapeFor,
  shapesForView,
  sideMarkers,
  zoomPoint,
} from '../bodyMap/shapes'
import type {
  BodyView,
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
  const y = cy - shape.hitR - 6
  if (shape.side === 'center') return { x: cx, y, anchor: 'middle' }
  // Side spots: the name sits above the spot and runs toward the middle of
  // the picture, never outward (on the back view the sides swap, so this
  // goes by position, not by side). Outward, a wrist or elbow name ran past
  // the picture, over the text next to it or off the screen.
  if (cx < BODY_WIDTH / 2) return { x: cx - shape.hitR, y, anchor: 'start' }
  return { x: cx + shape.hitR, y, anchor: 'end' }
}

interface RegionProps {
  shape: RegionShape
  interactive: boolean
  enabled: boolean
  selected: boolean
  previewed: boolean
  onSelect: (shape: RegionShape) => void
  onHover: (shape: RegionShape | null) => void
  onPassivePress?: (shape: RegionShape) => void
}

// A single interactive (or coming-soon) region: a transparent hit target that
// is at least 44 px at the rendered size, the visible spot, and a hover /
// focus label anchored to the body. An available region is a soft glow with a
// ring and a dot (green, orange when hovered or picked); a coming-soon one is
// a small grey dot. When the map is not interactive, only the spot is drawn.
function RegionGlyph({
  shape,
  interactive,
  enabled,
  selected,
  previewed,
  onSelect,
  onHover,
  onPassivePress,
}: RegionProps) {
  const { x, y, anchor } = labelPlacement(shape)
  const { cx, cy } = shape.center
  const soon = !enabled
  const label = soon ? `${shape.name} – coming soon` : shape.label

  const hitProps = {
    className: 'region-hit',
    cx,
    cy,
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
      className={`map-region${soon ? ' is-soon' : ''}${
        selected ? ' is-selected' : ''
      }${previewed ? ' is-preview' : ''}`}
    >
      {interactive ? (
        <circle {...hitProps} />
      ) : (
        onPassivePress !== undefined && (
          // A picture-only body can still be clicked with the mouse (see
          // onPictureClick). It is not a button: the keyboard and screen
          // readers use "Start over" in the top bar instead.
          <circle
            className="region-hit is-passive"
            data-spot={shape.label}
            cx={cx}
            cy={cy}
            r={shape.hitR}
            onClick={() => onPassivePress(shape)}
          />
        )
      )}
      {enabled ? (
        <>
          <circle className="spot-glow" cx={cx} cy={cy} r={shape.hitR} />
          <circle className="spot-ring" cx={cx} cy={cy} r={shape.hitR * 0.45} />
          <circle className="spot-core" cx={cx} cy={cy} r={shape.hitR * 0.16} />
        </>
      ) : (
        <circle className="region-dot" cx={cx} cy={cy} r={3} />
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
// names the region) and zooms to `focus`. `preview` lights a spot without
// selecting it, while the region list has that option under the pointer.
export function BodyMap({
  view,
  selected,
  preview = null,
  focus = null,
  zoom = 'step',
  interactive = true,
  onToggleView,
  onSelect,
  onClear,
  onPictureClick,
}: {
  view: BodyView
  selected: Spot | null
  preview?: Spot | null
  focus?: Spot | null
  zoom?: 'step' | 'preview'
  interactive?: boolean
  onToggleView: (view: BodyView) => void
  onSelect: (regionId: RegionId, side: RegionSide, label: string) => void
  onClear?: () => void
  // Only when the map is not interactive (the steps after the map): a click
  // on the picture, with the available region under the pointer, or null
  // when the click missed every available region.
  onPictureClick?: (spot: Spot | null) => void
}) {
  const [hoveredId, setHoveredId] = useState<string | null>(null)
  // Which body pictures have finished loading. The spots wait for the
  // picture they sit on, so they never float on an empty stage.
  const [loaded, setLoaded] = useState<Record<BodyView, boolean>>({
    front: false,
    back: false,
  })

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

  // The zoom is pure CSS: the point to zoom to and the middle of the picture
  // are passed as custom properties, and `.is-zoomed` turns the transform on.
  const shape =
    focus === null ? undefined : shapeFor(focus.regionId, focus.side)
  const point = shape === undefined ? undefined : zoomPoint(shape.center)
  const zoomStyle =
    point === undefined
      ? undefined
      : ({
          '--zx': point.cx,
          '--zy': point.cy,
          '--zmid': BODY_WIDTH / 2,
        } as CSSProperties)

  function press(shape: RegionShape) {
    if (isRegisteredRegion(shape.regionId)) {
      onSelect(shape.regionId, shape.side, shape.label)
    }
  }

  return (
    <div className="map">
      {/* A tap next to the body, outside any region, clears the pick. */}
      <div
        className={`map-stage${
          !interactive && onPictureClick !== undefined ? ' is-clickable' : ''
        }`}
        onClick={(event) => {
          const target = event.target as Element
          if (target.closest('.region-hit') !== null) return
          if (interactive) onClear?.()
          else onPictureClick?.(null)
        }}
      >
        <div className="map-svg-wrap">
          <svg
            className={`body-map${zoomStyle !== undefined ? ' is-zoomed' : ''}${
              zoomStyle !== undefined && zoom === 'preview'
                ? ' is-zoom-preview'
                : ''
            }`}
            viewBox={BODY_VIEWBOX}
            role={interactive ? 'group' : undefined}
            aria-label={interactive ? 'Body map' : undefined}
            aria-hidden={interactive ? undefined : true}
          >
            <defs>
              {/* The spot glows: green while waiting, orange when active. */}
              <radialGradient id="mappa-glow-idle">
                <stop offset="0" className="glow-idle" stopOpacity="0.28" />
                <stop offset="0.55" className="glow-idle" stopOpacity="0.1" />
                <stop offset="1" className="glow-idle" stopOpacity="0" />
              </radialGradient>
              <radialGradient id="mappa-glow-active">
                <stop offset="0" className="glow-active" stopOpacity="0.6" />
                <stop offset="0.45" className="glow-active" stopOpacity="0.3" />
                <stop offset="1" className="glow-active" stopOpacity="0" />
              </radialGradient>
            </defs>

            <g className="map-zoom" style={zoomStyle}>
              {/* Both pictures stay in the page and only the shown one is
                  visible, so Front / Back swaps at once, with no download
                  in between. */}
              {views.map((target) => (
                <image
                  key={target}
                  className="map-body"
                  aria-hidden="true"
                  href={target === 'back' ? bodyBack : bodyFront}
                  x={0}
                  y={0}
                  width={BODY_WIDTH}
                  height={BODY_HEIGHT}
                  visibility={target === view ? 'visible' : 'hidden'}
                  onLoad={() =>
                    setLoaded((prev) => ({ ...prev, [target]: true }))
                  }
                />
              ))}

              <g className={`map-spots${loaded[view] ? ' is-ready' : ''}`}>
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
                    previewed={
                      preview !== null &&
                      preview.regionId === shape.regionId &&
                      preview.side === shape.side
                    }
                    onSelect={press}
                    onHover={(target) => setHoveredId(target?.id ?? null)}
                    onPassivePress={
                      onPictureClick === undefined
                        ? undefined
                        : (target) =>
                            onPictureClick(
                              isRegisteredRegion(target.regionId)
                                ? {
                                    regionId: target.regionId,
                                    side: target.side,
                                  }
                                : null,
                            )
                    }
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
            </g>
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
