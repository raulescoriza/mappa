# Mappa – Body-region exercise flow prototype · Spec

## Goal
A small web prototype of the region-based exercise flow described in the case study
(https://raulescoriza.github.io/rehab-case-study.html). It must be clickable end to end
and be demoable in about 2 minutes. It is a portfolio piece, not a product.

## Scope
The regions registered in `src/domain/regions/index.ts`. The app opens on an **entry screen**: one card over a
blurred body with the "Portfolio demo, not for clinical use" notice and an "I understand, start" button. An (i)
button opens "About Mappa": what the demo is, the regions and a link to the case study. "Start over" (top bar,
from the first question to the plan) later returns to the body map, not to the entry screen.
Then six steps:

1. **Body map** – front/back toggle. Registered regions are selectable (per side, or as one
   region when it has no side); a region that is not registered is shown disabled with a "coming soon" label.
2. **Red-flag screen** – the region's yes/no questions. Any "yes" ends the flow on a referral screen
   whose urgency and copy depend on the question.
3. **Out-of-scope check** – the region's yes/no questions. A "yes" ends the flow on a calm
   "see a physio in person" screen (different tone from red flags).
4. **Irritability** – the region's multiple-choice questions → irritability (high / moderate / low)
   → starting level.
5. **Plan** – the exercises of the current level with dosage, frequency and a plain-language cue.
   Each exercise opens a detail page (steps, easier / harder, why, stop line). Video area is a
   placeholder ("Avatar demo · in development").
6. **Weekly check-in** – the user reports symptom response; the app says level up / stay /
   reduce load / level down and shows the new plan. Hidden in the UI until progress can be
   saved between visits; the rules stay in the engine with their tests.

### Non-goals
No backend, no accounts, no real videos, no analytics,
no i18n (English only), no persistence beyond the current session (optional: sessionStorage).

## Stack
- Vite + React + TypeScript (strict)
- Vitest for unit tests
- Plain CSS with CSS variables (no UI library, no Tailwind)
- Deployed to GitHub Pages with a GitHub Actions workflow (Vite `base: '/mappa/'`)

## Architecture
The clinical logic is **data + pure functions**, fully separate from the UI.
Adding a new region later must mean adding a data file, not changing the engine.

```
src/
  domain/
    types.ts         // Region, RedFlag, ExclusionQuestion, IrritabilityQuestion, Level, Exercise, CheckIn…
    regions/
      index.ts       // registry: the regions the app offers
      <region>.ts    // ALL of one region's content: questions, referrals, levels, exercises, thresholds
    engine.ts        // pure functions only, no React, no DOM
    engine.test.ts   // tests for every rule below
  ui/
    screens/         // one component per step
    components/      // BodyMap, YesNoQuestion, ExerciseCard, …
    flow.ts          // useReducer state machine: map → redFlags → (referral | scope) → (outOfScope | irritability) → plan → checkIn → plan
  styles/tokens.css  // design tokens (below)
  App.tsx
```

### Engine functions (signatures are a suggestion)
- `redFlagsByUrgency(region) → RedFlag[]` – the order the flags are asked: most urgent first.
- `screenRedFlags(region, answers) → { result: 'clear' } | { result: 'refer', flag: RedFlag } | { result: 'incomplete' }`
  – walks the flags in that order and stops at the first "yes".
- `checkScope(region, answers) → { result: 'inScope' } | { result: 'outOfScope', reason }`
- `classifyIrritability(region, answers) → 'high' | 'moderate' | 'low'`
- `startingLevel(region, irritability) → 1 | 2 | 3`
- `evaluateCheckIn(region, current: { level, load: 'normal' | 'reduced' }, checkIn)
   → { decision: 'up' | 'stay' | 'reduceLoad' | 'restoreLoad' | 'down', next: { level, load } }`

## Clinical content
**Source of truth: the region files, `src/domain/regions/<region>.ts`.** This spec describes the
structure every region must fill and the rules the engine applies to it; it does not copy the
questions, exercises or numbers, so there is one place per clinical fact.

Every clinical choice is reviewed and confirmed by Raúl (physiotherapist). Each region file says in
its header where its content comes from (clinical practice, published guidance) and its scope.

The list of available regions is the registry in `src/domain/regions/index.ts`; no document copies it.

### What a region provides
The `Region` type in `src/domain/types.ts` makes every field required, so a region file that misses
one does not compile:
- **Red flags**: yes/no questions, each with an urgency (`emergency` > `urgent` > `gp` / `doctor`) and referral copy.
- **Exclusions** (out of scope): yes/no questions, each with an outcome copy.
- **Evidence** on every red flag and exclusion: a checked source (`guideline` / `paper`, with link and
  how Mappa differs), or `clinicalJudgment` / `scope` with a note. Shared sources are in
  `src/domain/sources.ts`; see `docs/clinical-safety/`.
- **Irritability questions**: multiple choice; each option maps to high / moderate / low. Plus the screen title.
- **Starting level** per irritability, and a starting-level note.
- **Three levels**, each with frequency, a reduced-load description and its exercises (name, dosage, cue).
- **Check-in thresholds**: flare pain and good-response pain. Plus the region's wording of the "all sets completed" question.
- **Copy**: plan note and one message per check-in decision.

`src/domain/regions/regions.test.ts` checks every registered region's data (levels 1–3 in order,
unique question ids, good-response pain below flare pain).

### Rules (same for every region, in `engine.ts`)
- **Red flags**: asked most urgent first (emergency > urgent > GP/doctor); the first "yes" refers
  straight away. Because of the order, that is always the most urgent "yes".
- **Scope**: any "yes" ends the flow on a calm "see a physio in person" screen.
- **Irritability**: the category with most answers wins; on a tie the more irritable category wins (safety first).
- **Weekly check-in** inputs: pain during exercise 0–10; next morning better-or-same / worse; all sets
  completed (the region's wording); worse next morning in 2 sessions in a row.
  - **Flare** = pain during ≥ the region's flare pain, **or** worse next morning in 2 sessions in a row.
  - **Good response** = pain during ≤ the region's good-response pain **and** next morning better or same **and** all sets completed.
  - Evaluated in this order:
    1. Flare at normal load → **reduceLoad**: same level, reduced load.
    2. Flare at reduced load → **down** one level at normal load; at Level 1, **stay** at Level 1 with reduced load.
    3. Good response at reduced load → **restoreLoad**: same level, normal load (never skip straight up).
    4. Good response at normal load → **up** one level; at Level 3, stay at Level 3 and increase the load.
    5. Otherwise → **stay** (same level and load).

### Adding a region
1. Write `src/domain/regions/<region>.ts` (start from an existing one), state its scope and sources in the header, give every red flag and exclusion its `evidence`, and get it confirmed by Raúl.
2. Add its red flags to the confirmed urgency table in `src/domain/clinicalSafety.test.ts` and update `docs/clinical-safety/`.
3. Register it in `src/domain/regions/index.ts`.
4. On the body map, nothing to draw if the region already has a spot in `src/ui/bodyMap/shapes.ts` (front or back view): it becomes interactive once the region is registered.
No change to the engine, the flow or the screens should be needed; `src/ui/flow.fakeRegion.test.ts` proves it.

## Design
Match the Figma landing / case study.
```css
--bg:#F5F3EE; --surface:#FFFFFF; --ink:#14201C; --muted:#5A6763;
--primary:#0E6B5C; --primary-soft:#DCEEE8; --accent:#E2603F; --accent-soft:#FBE3DA;
--line:#E2DDD3; --body:#D8D2C6;
Headings: Fraunces 600 · Body: DM Sans (self-hosted with Fontsource, no request to Google)
```
- Body map layout, states and motion: see [docs/design/body-map-spec.md](docs/design/body-map-spec.md).
- Red flags / referral use `--accent`; out-of-scope uses neutral tones; plan uses `--primary`.
- Persistent footer: "Concept prototype. Not intended to diagnose, and not a substitute for an
  assessment by a healthcare professional."
- Accessible: real `<button>`s, visible focus, labelled inputs, works with keyboard only.

## Acceptance criteria
- Every rule in "Clinical content → Rules" has at least one unit test in `engine.test.ts` (using the shoulder's thresholds), including:
  most-urgent red flag wins, tie-break in irritability, pain exactly 3 vs exactly 4,
  flare at normal vs reduced load, Level 1 floor (stays reduced), Level 3 ceiling,
  and restoring load before levelling up.
- `npm test` and `npm run build` pass with no TypeScript errors.
- The full flow works on a 390px-wide phone and on desktop.
- Deployed on GitHub Pages; the URL is linked from the case study.
- README explains: what it is, the architecture (domain vs UI), how to run, and that it was
  built with AI coding agents from Raúl's spec and clinical logic.
