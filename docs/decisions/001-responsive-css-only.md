# 001 · Responsive layout with CSS only

Status: accepted · Date: 2026-11-12

## Context
On a phone, the selection panel is a bottom sheet that slides up when a
region is selected. On a desktop, it sits next to the body map. The body
map must always be visible, never cropped, and the page must never scroll.

## Options
A) CSS media queries: the browser applies the layout before the first
   paint, so it doesn't flash.
B) Detect the width in JavaScript: React has to re-render every time the
   width crosses 768 px.

## Decision
We chose A. CSS avoids the flash that JS and React cause when they
re-render as the width goes above or below 768 px.
We use 100dvh instead of 100vh. 100vh is measured as if the browser
address bar were hidden, so when the bar is visible the bottom gets
cropped. 100dvh adapts to the visible height as the bar shows or hides.

## Consequences
Good: no layout flash on load or on rotation, and the map is never cropped.
Bad: Vitest runs in jsdom, which ignores media queries, so the layout can
only be tested in a real browser (e.g. Playwright).
Bad: CSS controls how things look, not how they behave. Behaviour such as
closing the sheet with Escape needs JS.
Not done yet: fluid font sizes and a landscape-specific rule.
