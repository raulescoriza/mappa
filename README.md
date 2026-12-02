![CI](https://github.com/raulescoriza/mappa/actions/workflows/CI/badge.svg)

# Mappa

A clickable prototype of a shoulder assessment and exercise flow. You pick the
shoulder on a body map, answer a short safety screening, get a starting exercise
level based on how irritable the shoulder is, and then a weekly check-in decides
whether to progress, hold or reduce the load.

It is a portfolio piece, not a medical product. It does not diagnose and is not a
substitute for an assessment by a healthcare professional.

- [Live demo](https://raulescoriza.github.io/mappa/)
- [Case study](https://raulescoriza.github.io/rehab-case-study.html): the clinical
  reasoning behind the flow
- [Spec](SPEC.md): scope, clinical content and design (the source of truth)

## The flow

1. **Body map**: only the shoulders are selectable for now.
2. **Red flags**: five yes/no questions. Any "yes" ends the flow on a referral
   screen; the most urgent flag decides the copy.
3. **Out of scope**: two yes/no questions (recent surgery, very limited passive
   movement). A "yes" ends the flow with a calm "see a physio in person" message.
4. **Irritability**: three questions, classified high, moderate or low by
   majority. A tie counts as the more irritable category. High starts at Level 1;
   moderate and low start at Level 2.
5. **Plan**: the exercises of the current level, with dosage, frequency and a cue.
6. **Weekly check-in**: pain during exercise of 4/10 or more, or a worse next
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
    regions/shoulder.ts  # all shoulder content: questions, exercises, thresholds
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
Adding another body region should mean adding a data file, not changing the
engine.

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

I am a physiotherapist and Android developer. I wrote the spec and the clinical
logic (questions, thresholds, dosages and progression rules) from my clinical
practice. The code was written with AI coding agents working from that spec, one
task per pull request, and I reviewed every change before merging. The rules the
agents follow are in [AGENTS.md](AGENTS.md); design decisions are recorded in
[docs/decisions](docs/decisions/).

Stack: Vite, React, TypeScript (strict), Vitest, plain CSS.
