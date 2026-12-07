![CI](https://github.com/raulescoriza/mappa/actions/workflows/CI/badge.svg)

# Mappa

A clickable prototype of an assessment and exercise flow for body regions. You
pick a region on a body map, answer a short
safety screening, get a starting exercise level based on how irritable it is,
and the plan shows the exercises for that level. The weekly check-in rules that
progress, hold or reduce the load are built into the engine, but the check-in
screen is hidden until progress can be saved between visits.

It is a portfolio piece, not a medical product. It does not diagnose and is not a
substitute for an assessment by a healthcare professional.

- [Live demo](https://raulescoriza.github.io/mappa/)
- [Case study](https://raulescoriza.github.io/rehab-case-study.html): the clinical
  reasoning behind the flow
- [Spec](SPEC.md): scope, flow rules and design

## The flow

1. **Body map**: regions with clinical content are selectable; the rest are
   marked "coming soon".
2. **Red flags**: a few yes/no questions per region, most urgent first. The first "yes" ends
   the flow on a referral screen.
3. **Out of scope**: yes/no questions for cases that need a hands-on exam or a
   surgeon's protocol. A "yes" ends the flow with a calm "see a physio in person" message.
4. **Irritability**: three questions, classified high, moderate or low by
   majority. A tie counts as the more irritable category, which decides the
   starting level.
5. **Plan**: the exercises of the current level, with dosage, frequency and a cue.
6. **Weekly check-in** (in the engine and tested; the screen is hidden for now
   because nothing is saved between visits. Each region sets its own thresholds; these are the
   current ones): pain during exercise of 4/10 or more, or a worse next
   morning in two sessions in a row, reduces the load (and drops a level if it
   happens again at the reduced load). Pain of 3/10 or less, a same-or-better next
   morning and all sets completed moves you up. No improvement after about six
   weeks means an in-person assessment.

## Architecture

The clinical logic is data plus pure functions, kept apart from the UI:

```
src/
  domain/              # no React, no DOM
    types.ts           # Region, RedFlag, Level, CheckIn…
    regions/           # one file per region + index.ts, the registry
    engine.ts          # pure functions: screening, irritability, check-in rules
    engine.test.ts     # one or more tests per clinical rule
  ui/
    flow.ts            # state machine for the screens (useReducer)
    screens/           # one component per step
    components/        # BodyMap, ExerciseCard, PainSlider…
  styles/tokens.css    # design tokens
```

Why this split: every clinical decision lives in `engine.ts` and reads its
numbers from the region file, so it can be tested without rendering anything.
Adding a body region means adding a data file and registering it: the knee
was added without changing the engine, the flow or the screens, and a test with
a fake region checks that this stays true.

## Run it locally

Requires Node.js (the CI uses the current LTS).

```sh
npm ci
npm run dev      # start the dev server
npm test         # run the unit tests (Vitest)
npm run lint     # ESLint
npm run build    # type-check and build for production
```

CI runs lint, tests and build on every pull request. Pushing to `main` deploys
to GitHub Pages.

## How it was built

I am a physiotherapist and Android developer. I wrote the spec and the
shoulder's clinical logic (questions, thresholds, dosages and progression rules)
from my clinical practice. The knee content was drafted with an AI agent from
published guidance, then reviewed and confirmed by me. The code was written with AI coding agents working from that spec, one
task per pull request, and I reviewed every change before merging. The rules the
agents follow are in [AGENTS.md](AGENTS.md); design decisions are recorded in
[docs/decisions](docs/decisions/).

Stack: Vite, React, TypeScript (strict), Vitest, plain CSS.
