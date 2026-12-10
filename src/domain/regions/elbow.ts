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
    referralCopy: 'Book an appointment with your GP.',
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
  },
]

const exclusions: ExclusionQuestion[] = [
  {
    id: 'surgery',
    headline: 'Elbow surgery or a fracture recently?',
    details: ['In the last few months'],
    outcomeCopy: "Follow your surgeon's or doctor's rehab protocol.",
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
  },
  {
    id: 'medial',
    headline: 'Is the pain mainly on the inside of the elbow?',
    details: ['On the side nearest your body, with the palm facing forward'],
    outcomeCopy:
      'Pain on the inside of the elbow needs a different plan, which this demo does not cover yet. Get an in-person assessment.',
  },
  {
    id: 'neckReferral',
    headline: 'Does the pain start in your neck?',
    details: ['Neck pain that spreads down the arm to the elbow'],
    outcomeCopy:
      'This may come from your neck rather than the elbow. Get an in-person assessment to find the source.',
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
      },
      {
        id: 'isometric-grip',
        name: 'Gentle grip hold (isometric)',
        dosage: '5 × 20 s.',
        cue: 'Elbow bent, squeeze a rolled towel at about half effort and hold.',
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
      },
      {
        id: 'forearm-rotation',
        name: 'Forearm rotation with a hammer',
        dosage: '3 × 15.',
        cue: 'Elbow bent at your side, hold a hammer by the handle and turn the palm slowly up and down.',
      },
      {
        id: 'grip-squeeze',
        name: 'Grip squeeze',
        dosage: '3 × 10, 5 s each.',
        cue: 'Squeeze a soft ball or rolled towel, then let go slowly.',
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
      },
      {
        id: 'towel-twist',
        name: 'Towel twist',
        dosage: '3 × 10.',
        cue: 'Arms straight in front, wring a rolled towel as if squeezing out water, slowly.',
      },
      {
        id: 'bent-over-row',
        name: 'Bent-over row',
        dosage: '3 × 10–12.',
        cue: 'One hand on a table, pull a weight up to your ribs with the wrist straight.',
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
