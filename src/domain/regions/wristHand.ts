// ALL wrist and hand clinical content, reviewed by Raúl (Dec 2026) as the
// base pilot. Nothing clinical is hard-coded elsewhere.
//
// Scope: load-related wrist pain from overuse, only, for now. Pain at the base
// of the thumb (thumb arthritis, De Quervain's), fractures, infection,
// inflammatory arthritis, nerve symptoms (carpal tunnel) and a finger that
// locks are screened out.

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
    // A fall on the outstretched hand with pain at the base of the thumb can
    // be a scaphoid fracture, which is easy to miss and heals badly if missed.
    id: 'trauma',
    headline: 'Fell on your hand, and the wrist hurts or looks wrong?',
    details: [
      'After falling on an outstretched hand',
      'The wrist looks deformed or swollen, or it hurts at the base of the thumb',
    ],
    urgency: 'urgent',
    referralCopy: 'Go to A&E / urgent care today.',
  },
  {
    id: 'infection',
    headline: 'Fever, or a red, hot, swollen wrist or finger?',
    details: ['Without having injured it', 'Or after a cut or a bite'],
    urgency: 'urgent',
    referralCopy: 'See a doctor today.',
  },
  {
    // Inflammatory arthritis: early referral changes the outcome.
    id: 'inflammatory',
    headline: 'Swollen joints and long morning stiffness?',
    details: [
      'Several joints in the hands are swollen',
      'And they are stiff for more than an hour in the morning',
    ],
    urgency: 'gp',
    referralCopy: 'Book an appointment with your GP.',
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
    headline: 'Is the hand getting weaker or thinner?',
    details: [
      'You drop things more and more',
      'Or the muscles at the base of the thumb look thinner',
    ],
    urgency: 'doctor',
    referralCopy: 'See a doctor before starting exercises.',
  },
]

const exclusions: ExclusionQuestion[] = [
  {
    id: 'surgery',
    headline: 'Wrist or hand surgery, a fracture or a cast recently?',
    details: ['In the last few months'],
    outcomeCopy: "Follow your surgeon's or doctor's rehab protocol.",
  },
  {
    id: 'carpalTunnel',
    headline: 'Tingling in the thumb and first fingers?',
    details: [
      'Pins and needles or numbness in the thumb, index and middle fingers',
      'Often worse at night',
    ],
    outcomeCopy:
      'This sounds like a nerve squeezed at the wrist (carpal tunnel). Get an in-person assessment: it needs a different plan.',
  },
  {
    id: 'thumbBase',
    headline: 'Is the pain mainly at the base of your thumb?',
    details: ['On the thumb side of the wrist, worse when you pinch or grip'],
    outcomeCopy:
      'Pain at the base of the thumb needs a different plan, which this demo does not cover yet. Get an in-person assessment.',
  },
  {
    id: 'trigger',
    headline: 'Does a finger lock or click when you bend it?',
    details: [],
    outcomeCopy:
      'Get an in-person assessment: a finger that locks (trigger finger) needs a different treatment.',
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

// Grip and wrist strength, from holds to weight through the hands.
const levels: Level[] = [
  {
    number: 1,
    name: 'Isometrics and movement',
    frequency: 'daily',
    reducedLoad: '5 × 10 s at lighter effort',
    exercises: [
      {
        id: 'wrist-isometrics',
        name: 'Wrist holds in four directions (isometric)',
        dosage: '5 × 15–20 s each direction, no more than mild discomfort.',
        cue: 'Forearm on a table, press the hand up, down and to each side into your other hand without moving it.',
      },
      {
        id: 'tendon-glides',
        name: 'Tendon glides',
        dosage: '2 × 10, gently.',
        cue: 'Move slowly from open hand to hook fist, full fist and flat fist, back to open.',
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
        id: 'wrist-curl',
        name: 'Wrist curls, palm up and palm down',
        dosage: '3 × 12–15 each way.',
        cue: 'Forearm on a table, hand over the edge, lift a light weight and lower it slowly.',
      },
      {
        id: 'grip-squeeze',
        name: 'Grip squeeze',
        dosage: '3 × 10, 5 s each.',
        cue: 'Squeeze a soft ball or putty, then let go slowly.',
      },
    ],
  },
  {
    number: 3,
    name: 'Progressive load',
    frequency: 'every other day',
    reducedLoad:
      '3 × 8 with a lighter weight, or less weight through the hands',
    exercises: [
      {
        id: 'forearm-rotation',
        name: 'Forearm rotation with a hammer',
        dosage: '3 × 12–15.',
        cue: 'Elbow bent at your side, hold a hammer by the handle and turn the palm slowly up and down.',
      },
      {
        id: 'wall-push-up',
        name: 'Wall push-up',
        dosage: '3 × 10–12.',
        cue: 'Hands flat on a wall at shoulder height, bend the elbows and push back, weight through the palms.',
      },
      {
        id: 'farmer-carry',
        name: 'Carry a weight',
        dosage: '3 × 30 s each hand.',
        cue: 'Walk holding a bag or weight at your side, wrist straight, shoulders level.',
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

export const wristHand: Region = {
  id: 'wrist-hand',
  name: 'Wrist & hand',
  redFlags,
  exclusions,
  irritabilityQuestions,
  irritabilityTitle: 'How are the wrist and hand behaving?',
  levels,
  startingLevel,
  startingLevelNote: 'Level 3 if Level 2 feels easy',
  checkInThresholds,
  allSetsQuestion: 'Completed all sets with the wrist straight and steady?',
  planNote: 'No improvement after about 6 weeks? Get an in-person assessment.',
  exerciseStopLine:
    'Sharp pain, new swelling, or tingling or numbness in the fingers: stop and get it checked.',
  checkInMessages: {
    up: 'Good news: the wrist is responding, so the plan moves to the next step.',
    stay: 'Same level for now. The wrist is settling, and that is the aim at this stage.',
    reduceLoad:
      'A small flare: the load is reduced for this week to let the wrist settle down.',
    restoreLoad:
      'The wrist has settled back down, so the normal load for this level is back on.',
    down: 'We step back a level for now. Easier exercises while the wrist recovers.',
  },
}
