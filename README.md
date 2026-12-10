![CI](https://github.com/raulescoriza/mappa/actions/workflows/CI/badge.svg)

# Mappa

A clickable prototype that turns a physiotherapist's reasoning into an exercise
plan. You pick where it hurts on a body map, answer a short safety screen and a
few questions on how irritable it is, and get a starting exercise level with the
exercises for that level. Two regions are available: **shoulder** and **knee**.

It is a portfolio piece, not a medical product. It does not diagnose and is not a
substitute for an assessment by a healthcare professional. Nothing you enter is
stored or sent.

- [Live demo](https://raulescoriza.github.io/mappa/)
- [Case study](https://raulescoriza.github.io/rehab-case-study.html): the clinical
  reasoning behind the flow
- [Spec](SPEC.md): scope, flow rules and design

| Body map                              | One question per screen                             | Plan and exercise detail           |
| ------------------------------------- | --------------------------------------------------- | ---------------------------------- |
| ![Body map](docs/screenshots/map.png) | ![A safety question](docs/screenshots/question.png) | ![Plan](docs/screenshots/plan.png) |

## The flow

1. **Body map**: a rendered body with a Front / Back switch and "Your right /
   Your left" labels. The shoulder and the knee glow and can be picked on
   either side; the other regions are small grey dots marked "coming soon".
   Every region is also in a list ("pick from a list"), for keyboard and screen
   reader users: inside the side panel on a wide screen, in a bottom sheet on a
   phone. Picking a region shows its name as a big heading and a Continue
   button.
2. **Safety screen (red flags)**: yes/no questions, one per screen, most urgent
   first. The first "yes" stops the flow on a referral screen that says where
   to go (emergency number, A&E, a doctor or the GP).
3. **Out of scope**: questions for cases that need a hands-on exam or a
   surgeon's protocol. A "yes" ends with a calm "see a physio in person"
   message, not an alarm.
4. **Irritability**: three questions, classified high, moderate or low by
   majority. A tie counts as the more irritable category. This decides the
   starting level.
5. **Plan**: the exercises of the starting level, with dosage and frequency.
   Each exercise opens a detail page: how to do it, what to change if it hurts
   or feels too easy, why it is in the plan, and a stop line that is always
   visible.

During the questions the body stays on screen, zoomed to the chosen region,
with a progress bar. "Start over" asks for confirmation before it clears your
answers.

**Not in the app yet**

- **Weekly check-in**: the rules that move the plan up, hold it or reduce the
  load are in the engine and tested, but the screen is hidden because nothing
  is saved between visits.
- **Exercise content**: 1 of the 16 exercises (shoulder, Band external
  rotation) has its full detail text. The others show their cue as the only
  step until each text is clinically reviewed. There are no exercise videos
  yet; a placeholder shows instead.
- **Back view**: the switch shows the back of the body, but no region on it
  can be picked yet.

## Architecture

The clinical logic is data plus pure functions, kept apart from the UI:

```
src/
  domain/              no React, no DOM
    types.ts           Region, RedFlag, Level, Exercise, CheckIn…
    regions/           one file per region (shoulder.ts, knee.ts) + index.ts, the registry
    engine.ts          pure functions: screening, irritability, starting level, check-in rules
  ui/
    flow.ts            state machine for the steps (a reducer used with useReducer)
    screens/           one component per step; FlowStage keeps the body on screen
    components/        BodyMap, StepQuestion, ExerciseDetailPane, ConfirmDialog…
    bodyMap/shapes.ts  where each region's spot sits on the body
  assets/              the body renders, front and back
  styles/tokens.css    design tokens
e2e/                   Playwright tests: full flows and accessibility checks
```

Why this split: every clinical decision lives in `engine.ts` and reads its
numbers from the region file, so it can be tested without rendering anything.
Adding a body region means adding a data file and registering it: the knee was
added without changing the engine, the flow or the screens, and a test with a
fake region checks that this stays true.

Some choices on the UI side:

- **One question per screen**, as in the GOV.UK and NHS design patterns: one
  decision at a time, and a "yes" to a red flag can stop the flow at once.
- **Responsive layout in CSS**
  ([decision 001](docs/decisions/001-responsive-css-only.md)). A phone shows a
  card at the bottom of the screen; a wide screen puts the body and the card
  side by side. Two exceptions check the width in JavaScript, because the
  markup is different, not only the layout: the region list (inside the panel
  on a wide screen, a bottom sheet on a phone) and the exercise detail
  ("Easier" and "Harder" are tabs on a phone, two lists on a wide screen).
- **Native `<dialog>`** for the region list and the "Start over?"
  confirmation, so focus and Escape work without a library.
- **View transitions** when you open, close or move between exercises; a
  short slide when a new question comes in. Both are skipped when the browser
  has no support or the person asks for reduced motion.

## Tests

- **Unit tests** (Vitest): every clinical rule in the engine, the flow reducer,
  the body map shapes, and a fake region that proves a new region needs only a
  data file.
- **End-to-end tests** (Playwright) at a phone (390 px) and a desktop (1280 px)
  width: shoulder and knee from the entry screen to a plan, a red flag that
  refers, an exercise detail, and accessibility checks with axe on the main
  screens.

## Run it locally

Requires Node.js (the CI uses the current LTS).

```sh
npm ci
npm run dev
npm test
npm run e2e
npm run lint
npm run build
```

`npm run dev` starts the dev server, `npm test` runs the unit tests, `npm run
e2e` runs the Playwright tests (the first time, install the browser with `npx
playwright install chromium`), and `npm run build` type-checks and builds for
production.

CI runs lint, a format check, the unit tests, the build and the end-to-end
tests on every pull request. Pushing to `main` deploys to GitHub Pages.

## How it was built

I am a physiotherapist and Android developer. I wrote the spec and the
shoulder's clinical logic (questions, thresholds, dosages and progression rules)
from my clinical practice. The knee content was drafted with an AI agent from
published guidance, then reviewed and confirmed by me. I made the product and
UX decisions (the flow, the layout, what each screen shows), choosing between
mock-ups at phone and desktop sizes.

The code was written with AI coding agents working from that spec, one task per
pull request, and I reviewed every change before merging. I am also using the
project to learn TypeScript and React. The rules the agents follow are in
[AGENTS.md](AGENTS.md); design decisions are recorded in
[docs/decisions](docs/decisions/).

Stack: Vite, React, TypeScript (strict), Vitest, Playwright, plain CSS.

The body is a render made in Blender from a CC0 (public domain) MakeHuman
model.
