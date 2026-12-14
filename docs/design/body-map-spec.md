# Body map screen · design spec

How the map step looks and behaves today. The code is the source of truth:
`src/ui/screens/FlowStage.tsx`, `src/ui/components/BodyMap.tsx`,
`src/ui/components/SelectionPanel.tsx`, `src/ui/bodyMap/shapes.ts` and
`src/ui/styles/body-map.css`. Update this file when the behaviour changes.

## The body

- A rendered body (`src/assets/body-front.webp` and `body-back.webp`, made in
  Blender from a CC0 MakeHuman model), drawn inside an SVG so the region spots
  sit on top of it at fixed positions.
- The front view faces you: your right is on the left of the screen. "Your
  right" / "Your left" labels sit in the top corners.
- A Front / Back switch under the body. The back view has no regions yet and
  says "Back view coming soon". Switching view clears the pick.

## Regions

- Every region has a spot, measured on the render (`frontShapes` in
  `shapes.ts`). Whether it can be picked is decided by the region registry
  (`src/domain/regions`), never hard-coded.
- Available (shoulder, knee): a soft green glow with a ring and a dot.
- Coming soon (neck, elbow, wrist & hand, hip, ankle): a small grey dot.
- Every tap target is at least 44 px at the rendered size (a transparent circle
  around the spot).

| State                        | Available region                          | Coming-soon dot             |
| ---------------------------- | ----------------------------------------- | --------------------------- |
| Default                      | green glow, ring and dot                  | small grey dot              |
| Hover (pointer devices only) | orange glow + label ("Right shoulder")    | label "Elbow – coming soon" |
| Focus (keyboard)             | same as hover                             | same label                  |
| Selected                     | orange glow                               | –                           |
| Previewed from the list      | orange glow while the pointer is on a row | –                           |

## Layout

| Viewport | Layout                                                                                                                                                                                                                                                                                                                                                                  |
| -------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| < 768 px | One column: "Where does it hurt?", "Tap the body, or pick from a list", the body, the switch. After a pick, the intro and footer hide and a compact card under the body shows the region name, Continue and "pick another region". The list opens in a bottom sheet: a tap on a side lights its spot and zooms in a little, and "Continue with …" starts the questions. |
| ≥ 768 px | Two columns, body 2fr and panel 3fr, inside a container of max 1440 px. Before a pick the panel shows a large "Where does it hurt?" with a hand-drawn arrow toward the body (hidden under 900 px). After a pick: the region as a big heading, "Ready for the assessment?", Continue. The list replaces the panel text in the same place.                                |
| Any size | The body is sized by the available height and is never cropped.                                                                                                                                                                                                                                                                                                         |

The layout is CSS. The list is the exception: it is different markup (in the
panel vs. a `<dialog>` sheet), so `FlowStage` checks the width with
`useMediaQuery`.

## Behaviour

- Tap a spot to pick it. Tap next to the body, outside any spot, or press
  Escape, to clear the pick.
- The region list is the accessible alternative to the map. When it opens in
  the panel, focus moves to its heading. The phone sheet closes on a tap
  outside it.
- Continue starts the questions. The body stays on screen and zooms to the
  picked region.

## Motion

- Panel text fades in (260 ms) when it changes.
- Zoom to the region: 700 ms.
- `prefers-reduced-motion: reduce`: no fades, no zoom animation.

## History

`docs/design/screens/` and `docs/design/body-front.svg` are the first Figma
design (November 2026): a flat silhouette with a side panel and a bottom
sheet. They are kept for reference only and no longer match the app.
