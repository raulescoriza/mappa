![CI](https://github.com/raulescoriza/mappa/actions/workflows/CI/badge.svg)

# Mappa

A clickable prototype that turns a physiotherapist's reasoning into an exercise
plan. You pick where it hurts on a body map, answer a short safety screen and a
few questions on how irritable it is, and get a starting exercise level with the
exercises for that level. All eight body regions are available (neck,
shoulder, elbow, wrist and hand, lower back, hip, knee and ankle), each with one
typical condition for now.

It is a portfolio piece, not a medical product. It does not diagnose and is not a
substitute for an assessment by a healthcare professional. Nothing you enter is
stored or sent.

- [Live demo](https://raulescoriza.github.io/mappa/)
- [Case study](https://raulescoriza.github.io/rehab-case-study.html): the clinical
  reasoning behind the flow
- [Spec](SPEC.md): scope, flow rules and design
- [Clinical safety](docs/clinical-safety/): hazard log and the source of every
  clinical rule

| Entry                                       | Body map                              | One question per screen                             | Plan                               |
| ------------------------------------------- | ------------------------------------- | --------------------------------------------------- | ---------------------------------- |
| ![Entry screen](docs/screenshots/entry.png) | ![Body map](docs/screenshots/map.png) | ![A safety question](docs/screenshots/question.png) | ![Plan](docs/screenshots/plan.png) |

## Clinical safety

Every red flag, exclusion and engine rule records where it comes from: a
guideline or paper that was read and checked, or an open note that it rests on
clinical judgment. Of the 69 red flags and exclusions, 23 cite a source, 30 rest
on clinical judgment and 16 are scope choices for the demo.

A [hazard log](docs/clinical-safety/hazard-log.md), in the structure of the NHS
DCB0129 standard (without claiming compliance), links each safety control to the
test that checks it. If an urgency changes, a red flag disappears or a rule loses
its source, a test fails. The audit found two referrals less urgent than their source asked for; both were raised after a clinical decision, and a test now fails if any rule is marked less urgent than its source.

The tests prove the code follows the documented rules, not that the rules are
clinically right. The rules are traceable, not clinically validated.

## The flow

The app opens on one card over a blurred body: the "Portfolio demo, not for
clinical use" notice and an "I understand, start" button. The (i) button
("About Mappa") has the rest: what the app does, the regions, the case study
and the credit.

1. **Body map**: a rendered body with a Front / Back switch and "Your right /
   Your left" labels. The joints of the arms and legs are on the front view,
   on either side; the neck and the lower back are on the back view, and
   picking one of them from the list turns the body round. Every region is
   also in a list ("pick from a list"), for keyboard and screen reader users:
   inside the side panel on a wide screen, in a bottom sheet on a phone. In
   the sheet, tapping a side lights that spot on the body above and zooms in
   a little, and "Continue with right shoulder" starts the questions.
   The sheet closes with its ×, a tap outside it or a drag down. Picking a
   region on the body shows its name as a big heading and a Continue button.
2. **Safety screen (red flags)**: yes/no questions, one per screen, most urgent
   first, under a small orange "Safety check · 2 of 5" label. The first "yes"
   stops the flow on a referral screen that says where to go (emergency
   number, A&E, a doctor or the GP).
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
with a progress bar. "Start over" sits in the top bar from the first question
to the plan, and asks for confirmation before it clears your answers.

**Not in the app yet**

- **Weekly check-in**: the rules that move the plan up, hold it or reduce the
  load are in the engine and tested, but the screen is hidden because nothing
  is saved between visits.
- **Exercise videos and images**: all 63 exercises have their detail text,
  but there is no video or image yet; a placeholder shows instead.
- **More than one condition per region**: each region covers one typical
  condition (for example tennis elbow, or Achilles tendon pain at the ankle).
  Other conditions are screened out with a calm "not covered yet" message.
  Supporting several will need a change in the domain model, not only data.
- **Back view**: only the neck and the lower back are on it; the paired joints
  are on the front view only.

## Architecture

The clinical logic is data plus pure functions, kept apart from the UI:

```
src/
  domain/              no React, no DOM
    types.ts           Region, RedFlag, Level, Exercise, CheckIn…
    regions/           one file per region (shoulder.ts, knee.ts…) + index.ts, the registry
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
Adding a body region means adding a data file and registering it: seven regions
were added after the shoulder without changing the engine, the flow or the
screens, and a test with a fake region checks that this stays true. The only UI
work was giving the back view its spots, for the neck and the lower back.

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
- **Native `<dialog>`** for the region list, "About Mappa" and the "Start
  over?" confirmation, so focus and Escape work without a library.
- **Self-hosted fonts**: Fraunces and DM Sans are bundled with the app
  (Fontsource packages) instead of loaded from Google Fonts. Loading them
  from Google would send every visitor's IP address to Google, and the app
  promises that nothing is sent anywhere.
- **View transitions** when you open, close or move between exercises; a
  short slide when a new question comes in. Both are skipped when the browser
  has no support or the person asks for reduced motion.

## Tests

- **Unit tests** (Vitest): every clinical rule in the engine, the safety
  controls in the [hazard log](docs/clinical-safety/hazard-log.md), the flow reducer,
  the body map shapes, a check that every exercise has its detail page, and a
  fake region that proves a new region needs only a data file.
- **End-to-end tests** (Playwright) at a phone (390 px) and a desktop (1280 px)
  width: shoulder, knee and lower back from the entry screen to a plan, a red
  flag that refers, an exercise detail, and accessibility checks with axe on the main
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
from my clinical practice. The other seven regions were drafted with an AI
agent from published guidance, then reviewed and confirmed by me one region at a
time: I changed urgencies, narrowed each region to one condition and made cauda
equina an emergency question in every lower-limb region. The detail text of
all 63 exercises was drafted the same way and reviewed by me; for example, the
calf raise on a step now lowers the heels below step level, and the holds get
harder by time first, then by range. I made the product and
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
