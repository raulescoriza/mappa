// ALL elbow clinical content, reviewed by Raúl (Dec 2026) as the base pilot.
// Nothing clinical is hard-coded elsewhere.
//
// Scope: load-related pain on the outside of the elbow (tennis elbow,
// lateral elbow tendinopathy) only, for now. Pain on the inside (golfer's
// elbow), fractures, infection, nerve symptoms, a stiff elbow and pain that
// comes from the neck are screened out.

import type {
  CheckInThresholds,
  ExclusionQuestion,
  Irritability,
  IrritabilityQuestion,
  Level,
  LevelNumber,
  Region,
  RedFlag,
} from '../types'
import { sources, systemicEvidence } from '../sources'

const redFlags: RedFlag[] = [
  {
    // Adapted for patients from the elbow extension test: a fall and an elbow
    // that can't fully straighten suggests a fracture.
    id: 'trauma',
    headline: "After a fall, the elbow won't straighten?",
    details: [
      'After a fall or a blow',
      "And you can't fully straighten the elbow, or it looks deformed",
    ],
    urgency: 'urgent',
    referralCopy: 'Go to A&E / urgent care today.',
    evidence: {
      kind: 'guideline',
      ...sources.appelboam2008,
      deviation:
        'The test is done by a clinician; Mappa asks the person whether they can fully straighten the elbow after the fall, and sends to A&E the same day, where the paper recommends an X-ray.',
    },
  },
  {
    // Septic arthritis or infected olecranon bursitis.
    id: 'infection',
    headline: 'Fever, or a red, hot, swollen elbow?',
    details: [
      'Without having injured it',
      'Or a swelling on the tip of the elbow that is red and hot',
    ],
    urgency: 'urgent',
    referralCopy: 'See a doctor today.',
    evidence: {
      kind: 'clinicalJudgment',
      note: 'A hot, swollen joint with fever can be septic arthritis and needs same-day care. Source still to check: BSR/BOA guideline on the hot swollen joint.',
    },
  },
  {
    id: 'systemic',
    headline: 'Cancer, weight loss or constant night pain?',
    details: [
      "You've had cancer",
      'Or lost weight without trying',
      "Or the pain at night doesn't ease in any position",
    ],
    urgency: 'gp',
    referralCopy: 'Ask your GP for an urgent appointment this week.',
    evidence: systemicEvidence,
  },
  {
    id: 'neuro',
    headline: 'Tingling, numbness or weakness in the hand?',
    details: [
      'Tingling or numbness in the fingers',
      'Or the hand is getting weaker, or its muscles look thinner',
    ],
    urgency: 'doctor',
    referralCopy: 'See a doctor before starting exercises.',
    evidence: {
      kind: 'clinicalJudgment',
      note: 'Nerve symptoms need a medical assessment before loading. Still to check: whether progressive weakness should be urgent rather than routine.',
    },
  },
]

const exclusions: ExclusionQuestion[] = [
  {
    id: 'surgery',
    headline: 'Elbow surgery or a fracture recently?',
    details: ['In the last few months'],
    outcomeCopy: "Follow your surgeon's or doctor's rehab protocol.",
    evidence: {
      kind: 'scope',
      note: "After recent surgery or a fracture the surgeon's or doctor's protocol applies. Outside the demo.",
    },
  },
  {
    id: 'stiffness',
    headline: "Can't fully bend or straighten the elbow?",
    details: [
      'Even when you use the other hand to help it',
      'Or it locks or catches',
    ],
    outcomeCopy:
      'Get an in-person assessment: a stiff or locking elbow needs a hands-on exam (possible joint problem).',
    evidence: {
      kind: 'clinicalJudgment',
      note: 'A stiff or locking elbow suggests a joint problem that needs a hands-on exam.',
    },
  },
  {
    id: 'medial',
    headline: 'Is the pain mainly on the inside of the elbow?',
    details: ['On the side nearest your body, with the palm facing forward'],
    outcomeCopy:
      'Pain on the inside of the elbow needs a different plan, which this demo does not cover yet. Get an in-person assessment.',
    evidence: {
      kind: 'scope',
      note: 'The demo covers lateral elbow pain (tennis elbow) only.',
    },
  },
  {
    id: 'neckReferral',
    headline: 'Does the pain start in your neck?',
    details: ['Neck pain that spreads down the arm to the elbow'],
    outcomeCopy:
      'This may come from your neck rather than the elbow. Get an in-person assessment to find the source.',
    evidence: {
      kind: 'scope',
      note: 'Pain referred from the neck needs the source assessed first. Outside the demo.',
    },
  },
]

// Same irritability questions as the other regions: rest pain, night
// pain and how long pain lasts after activity are not region-specific.
const irritabilityQuestions: IrritabilityQuestion[] = [
  {
    id: 'painAtRest',
    question: 'Do you have pain at rest?',
    options: [
      { label: 'Yes', level: 'high' },
      { label: 'Sometimes', level: 'moderate' },
      { label: 'No', level: 'low' },
    ],
  },
  {
    id: 'nightWaking',
    question: 'Does the pain wake you at night?',
    options: [
      { label: 'Almost every night', level: 'high' },
      { label: 'Sometimes', level: 'moderate' },
      { label: 'Rarely', level: 'low' },
    ],
  },
  {
    id: 'painAfterActivity',
    question: 'After activity, how long does the pain last?',
    options: [
      { label: 'Hours', level: 'high' },
      { label: 'Less than 1 hour', level: 'moderate' },
      { label: 'Minutes', level: 'low' },
    ],
  },
]

// Progressive loading of the wrist extensors, from isometrics to slow heavy
// lifts, as in the exercise programmes for lateral elbow tendinopathy.
const levels: Level[] = [
  {
    number: 1,
    name: 'Isometrics',
    frequency: 'daily',
    reducedLoad: '5 × 20 s at lighter effort',
    exercises: [
      {
        id: 'isometric-wrist-extension',
        name: 'Wrist extension hold (isometric)',
        dosage: '5 × 30–45 s, no more than mild discomfort.',
        cue: 'Forearm resting on a table, palm down, press the back of the hand up into your other hand.',
        detail: {
          steps: [
            'Forearm on a table, palm down, hand over the edge.',
            'Put your other hand on the back of the hand and press up into it.',
            'Hold 30–45 s, without the hand moving.',
          ],
          easier: ['Press more gently.', 'Hold 20 s.', 'Bend the elbow more.'],
          harder: ['Hold 60 s.', 'Do it with the elbow straighter.'],
          why: 'A hold without movement can ease elbow pain, and it starts loading the tendon on the outside of the elbow.',
        },
      },
      {
        id: 'isometric-grip',
        name: 'Gentle grip hold (isometric)',
        dosage: '5 × 20 s.',
        cue: 'Elbow bent, squeeze a rolled towel at about half effort and hold.',
        detail: {
          steps: [
            'Sit with the elbow bent and the forearm resting on a table.',
            'Squeeze a rolled towel at about half effort.',
            'Hold 20 s, then let go slowly.',
          ],
          easier: ['Squeeze more gently.', 'Hold 10–15 s.'],
          harder: ['Hold 30 s.', 'Straighten the elbow a little.'],
          why: 'Gripping loads the sore tendon, so a gentle hold gets it used to gripping again.',
        },
      },
    ],
  },
  {
    number: 2,
    name: 'Light load',
    frequency: 'every other day',
    reducedLoad: '2 × 10 with a lighter weight',
    exercises: [
      {
        id: 'wrist-extension',
        name: 'Wrist extension with a light weight',
        dosage: '3 × 15.',
        cue: 'Forearm on a table, palm down, lift the hand up, then lower it slowly over 3 seconds.',
        detail: {
          steps: [
            'Forearm on a table, palm down, hand over the edge, a light weight in the hand.',
            'Lift the hand up in 1–2 s.',
            'Lower it slowly, over 3 s.',
          ],
          easier: [
            'Use a lighter weight, or none.',
            'Lift with the help of your other hand and lower on your own.',
            'Still too much: go back to Level 1.',
          ],
          harder: [
            'Use a slightly heavier weight.',
            'Take 4–5 s on the way down.',
          ],
          why: 'Slow lowering strengthens the tendon on the outside of the elbow.',
        },
      },
      {
        id: 'forearm-rotation',
        name: 'Forearm rotation with a hammer',
        dosage: '3 × 15.',
        cue: 'Elbow bent at your side, hold a hammer by the handle and turn the palm slowly up and down.',
        detail: {
          steps: [
            'Sit with the forearm on a table or your thigh, elbow bent at 90°.',
            'Hold a hammer by the handle, head pointing up.',
            'Turn the palm slowly down, back to the middle, then up.',
          ],
          easier: [
            'Hold the hammer closer to its head.',
            'Make the turn smaller.',
          ],
          harder: [
            'Hold the hammer nearer the end of the handle.',
            'Turn more slowly.',
          ],
          why: 'It strengthens the forearm muscles that turn the hand, as in using a screwdriver.',
        },
      },
      {
        id: 'grip-squeeze',
        name: 'Grip squeeze',
        dosage: '3 × 10, 5 s each.',
        cue: 'Squeeze a soft ball or rolled towel, then let go slowly.',
        detail: {
          steps: [
            'Hold a soft ball, putty or a rolled towel.',
            'Squeeze for 5 s.',
            'Let go slowly.',
          ],
          easier: ['Squeeze more gently.', 'Use something softer.'],
          harder: ['Use a firmer ball.', 'Squeeze for 10 s.'],
          why: 'It builds grip strength while the tendon gets used to load.',
        },
      },
    ],
  },
  {
    number: 3,
    name: 'Progressive load',
    frequency: 'every other day',
    reducedLoad: '3 × 8–10 with a lighter weight',
    exercises: [
      {
        id: 'heavy-wrist-extension',
        name: 'Slow, heavier wrist extension',
        dosage: '3 × 8–12.',
        cue: 'A weight you can lift about 12 times: 3 seconds up, 3 seconds down.',
        detail: {
          steps: [
            'Forearm on a table, palm down, hand over the edge.',
            'Use a weight you can lift about 12 times.',
            'Lift in 3 s, lower in 3 s.',
          ],
          easier: ['Use the Level 2 weight.', 'Do fewer repetitions per set.'],
          harder: ['Add a little weight.', 'Do it with the elbow straighter.'],
          why: 'Heavy, slow work makes the tendon stronger and able to take more load.',
        },
      },
      {
        id: 'towel-twist',
        name: 'Towel twist',
        dosage: '3 × 10.',
        cue: 'Arms straight in front, wring a rolled towel as if squeezing out water, slowly.',
        detail: {
          steps: [
            'Hold a rolled towel in both hands, arms straight in front.',
            'Twist it slowly, as if wringing out water.',
            'Twist one way, then the other.',
          ],
          easier: ['Bend the elbows.', 'Twist more gently.'],
          harder: ['Use a thicker towel.', 'Hold each twist for 5 s.'],
          why: 'It combines grip and turning the wrist, as many daily tasks do.',
        },
      },
      {
        id: 'bent-over-row',
        name: 'Bent-over row',
        dosage: '3 × 10–12.',
        cue: 'One hand on a table, pull a weight up to your ribs with the wrist straight.',
        detail: {
          steps: [
            'One hand and knee on a bench or chair, back flat.',
            'Hold a weight in the other hand, wrist straight.',
            'Pull the weight up to your ribs, then lower in 3 s.',
          ],
          easier: ['Use a lighter weight.', 'Do fewer repetitions per set.'],
          harder: ['Use a heavier weight.', 'Hold 2 s at the top.'],
          why: 'It loads the whole arm while the wrist stays still, a step towards lifting and carrying.',
        },
      },
    ],
  },
]

const startingLevel: Record<Irritability, LevelNumber> = {
  high: 1,
  moderate: 2,
  low: 2,
}

const checkInThresholds: CheckInThresholds = {
  flarePain: 4,
  goodResponsePain: 3,
}

export const elbow: Region = {
  id: 'elbow',
  name: 'Elbow',
  redFlags,
  exclusions,
  irritabilityQuestions,
  irritabilityTitle: 'How is the elbow behaving?',
  levels,
  startingLevel,
  startingLevelNote: 'Level 3 if Level 2 feels easy',
  checkInThresholds,
  allSetsQuestion: 'Completed all sets with a slow, controlled lowering?',
  planNote:
    'Tennis elbow often takes a few months to settle. No improvement after about 6 weeks? Get an in-person assessment.',
  exerciseStopLine:
    'Sharp pain, tingling into the fingers, or the elbow locking: stop and get it checked.',
  checkInMessages: {
    up: 'Good news: the elbow is responding, so the plan moves to the next step.',
    stay: 'Same level for now. The elbow is settling, and that is the aim at this stage.',
    reduceLoad:
      'A small flare: the load is reduced for this week to let the elbow settle down.',
    restoreLoad:
      'The elbow has settled back down, so the normal load for this level is back on.',
    down: 'We step back a level for now. Easier exercises while the elbow recovers.',
  },
}
