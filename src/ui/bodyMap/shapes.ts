// Region spots for the body map.
//
// The body is a picture (src/assets/body-front.webp and body-back.webp,
// rendered in Blender from a CC0 MakeHuman model). Its 1180 x 2200 px map onto the SVG viewBox at 5 px
// per unit, so the viewBox is 236 x 440 and a spot's center is its pixel
// position divided by 5.
//
// A spot is interactive only when its regionId exists in the region registry
// (src/domain/regions). Every other spot is shown but disabled with a
// "coming soon" label. Sides follow anatomy, not the screen: in the front view
// the patient's right side is on the viewer's left.

export type BodySide = 'left' | 'right'

// Where a selection sits on the body: a side for paired regions (shoulder,
// knee) or 'center' for midline regions that have no side (neck, lumbar).
export type RegionSide = BodySide | 'center'

export type BodyView = 'front' | 'back'

export type RegionId =
  | 'neck'
  | 'shoulder'
  | 'elbow'
  | 'wrist-hand'
  | 'lumbar'
  | 'hip'
  | 'knee'
  | 'ankle'

export const BODY_WIDTH = 236
export const BODY_HEIGHT = 440
export const BODY_VIEWBOX = `0 0 ${BODY_WIDTH} ${BODY_HEIGHT}`
// The body's middle line on the render, a little right of the image's middle.
const BODY_MIDLINE = 118.7

export interface BodyPoint {
  cx: number
  cy: number
}

// One region on one side of the body. `center` is where its spot is drawn;
// the transparent circle of radius `hitR` around it is the tap target, sized
// so it is at least 44 px at the rendered size.
export interface RegionShape {
  id: string
  view: BodyView
  regionId: RegionId
  side: RegionSide
  // Region base name ("Shoulder"); `label` is the side-specific full name.
  name: string
  label: string
  center: BodyPoint
  hitR: number
}

// Coming-soon spots are small, so a smaller tap target is enough.
const SMALL = 16

function spot(
  regionId: RegionId,
  side: RegionSide,
  name: string,
  x: number,
  y: number,
  hitR = SMALL,
  view: BodyView = 'front',
): RegionShape {
  const label =
    side === 'center'
      ? name
      : `${side === 'right' ? 'Right' : 'Left'} ${name.toLowerCase()}`
  return {
    id: `${view}-${regionId}-${side}`,
    view,
    regionId,
    side,
    name,
    label,
    center: { cx: x, cy: y },
    hitR,
  }
}

// A region on both sides. `x` is the patient's right side, which the front
// view shows on the left of the screen; the left side is its mirror image.
function pair(
  regionId: RegionId,
  name: string,
  x: number,
  y: number,
  hitR = SMALL,
): RegionShape[] {
  return [
    spot(regionId, 'right', name, x, y, hitR),
    spot(regionId, 'left', name, round(2 * BODY_MIDLINE - x), y, hitR),
  ]
}

function round(value: number): number {
  return Math.round(value * 10) / 10
}

// Measured on the front render (pixel position / 5).
export const frontShapes: readonly RegionShape[] = [
  ...pair('shoulder', 'Shoulder', 64, 120, 24),
  ...pair('elbow', 'Elbow', 50.2, 172, 20),
  ...pair('wrist-hand', 'Wrist & hand', 31, 224, 20),
  ...pair('hip', 'Hip', 90, 228, 22),
  ...pair('knee', 'Knee', 81, 322, 18),
  ...pair('ankle', 'Ankle', 71.2, 408, 20),
]

// The back render's middle line, measured the same way: the picture is the
// front one seen from behind, so it sits a little left of the image's middle.
const BACK_MIDLINE = 117

// Measured on the back render. Only the midline regions for now, and only
// here: neck and lower back pain is felt at the back of the body.
export const backShapes: readonly RegionShape[] = [
  spot('neck', 'center', 'Neck', BACK_MIDLINE, 84, 20, 'back'),
  spot('lumbar', 'center', 'Lower back', BACK_MIDLINE, 176, 26, 'back'),
]

// "Your right" / "Your left" in the top corners. The front view faces you, so
// your right is on the left of the screen; the back view is the other way
// round.
export interface SideMarker {
  text: string
  x: number
  anchor: 'start' | 'end'
}

export function sideMarkers(view: BodyView): SideMarker[] {
  const [left, right] =
    view === 'front' ? ['Your right', 'Your left'] : ['Your left', 'Your right']
  return [
    { text: left, x: 4, anchor: 'start' },
    { text: right, x: BODY_WIDTH - 4, anchor: 'end' },
  ]
}

// The shape for one region and side, if the map has one: the front view's
// when the region is on both views, else the back view's. The panel uses its
// label ("Left knee") and the stage zooms to its center, on its view.
export function shapeFor(
  regionId: string,
  side: RegionSide,
): RegionShape | undefined {
  const matches = (shape: RegionShape) =>
    shape.regionId === regionId && shape.side === side
  return frontShapes.find(matches) ?? backShapes.find(matches)
}

// The view that shows a region: front unless only the back view has it (the
// neck and the lower back). Picking from the list and the later steps turn the body to it.
export function viewOf(regionId: string, side: RegionSide): BodyView {
  return shapeFor(regionId, side)?.view ?? 'front'
}

// Where the stage zooms for a region. Vertically, the region itself.
// Horizontally, halfway between the region and the middle of the body: the
// region stays near the center, and the body fills the stage instead of
// leaving an empty side (a shoulder sits far from the middle).
export function zoomPoint(center: BodyPoint): BodyPoint {
  return { cx: (center.cx + BODY_MIDLINE) / 2, cy: center.cy }
}

export function shapesForView(view: BodyView): readonly RegionShape[] {
  return view === 'front' ? frontShapes : backShapes
}

// True when `view` has a spot for this region and side.
export function isOnView(
  regionId: string,
  side: RegionSide,
  view: BodyView,
): boolean {
  return shapesForView(view).some(
    (shape) => shape.regionId === regionId && shape.side === side,
  )
}

// The head-to-toe region list shown in the side panel / bottom sheet. It is
// the accessible alternative to the map: enabled vs coming-soon is decided by
// the region registry, never hard-coded here.
export interface RegionListItem {
  regionId: RegionId
  name: string
  sides: readonly RegionSide[]
}

export const regionList: readonly RegionListItem[] = [
  { regionId: 'neck', name: 'Neck', sides: ['center'] },
  { regionId: 'shoulder', name: 'Shoulder', sides: ['right', 'left'] },
  { regionId: 'elbow', name: 'Elbow', sides: ['right', 'left'] },
  { regionId: 'wrist-hand', name: 'Wrist & hand', sides: ['right', 'left'] },
  { regionId: 'lumbar', name: 'Lower back', sides: ['center'] },
  { regionId: 'hip', name: 'Hip', sides: ['right', 'left'] },
  { regionId: 'knee', name: 'Knee', sides: ['right', 'left'] },
  { regionId: 'ankle', name: 'Ankle', sides: ['right', 'left'] },
]

// True when `side` is one the region actually has: left / right for paired
// regions, 'center' for midline ones. Stops a "center shoulder" or a "left
// neck" from ever reaching the flow.
export function isValidSide(regionId: string, side: RegionSide): boolean {
  const item = regionList.find((entry) => entry.regionId === regionId)
  return item !== undefined && item.sides.includes(side)
}
