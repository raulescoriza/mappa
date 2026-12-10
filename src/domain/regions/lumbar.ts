// ALL lower back clinical content, reviewed by Raúl (Dec 2026) as the base
// pilot. Nothing clinical is hard-coded elsewhere.
//
// Scope: non-specific, load-related low back pain. Cauda equina syndrome,
// fracture, infection, cancer, inflammatory back pain, nerve root pain,
// recent surgery and pregnancy are screened out.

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
    id: 'caudaEquina',
    headline: 'Numb around your bottom, or bladder or bowel changes?',
    details: [
      'Numbness or tingling around your bottom or genitals',
      'Or new trouble starting to pee, or controlling your bladder or bowels',
      'Or both legs getting weak',
    ],
    urgency: 'emergency',
    referralCopy:
      'Go to A&E now, or call the emergency number (112). Do not wait.',
  },
  {
    // Abdominal aortic aneurysm.
    id: 'aorta',
    headline: 'Sudden, severe pain in the back or tummy, and faint?',
    details: [
      'Sudden, severe or tearing pain in the back or tummy',
      'With feeling faint, sweaty or dizzy',
    ],
    urgency: 'emergency',
    referralCopy: 'Call the emergency number (112) now.',
  },
  {
    id: 'fracture',
    headline: 'A fall or injury, or weak bones?',
    details: [
      'The pain started after a fall or an accident',
      'Or after a small bump or lift, if you have osteoporosis or take steroid tablets',
    ],
    urgency: 'urgent',
    referralCopy: 'See a doctor today.',
  },
  {
    id: 'infection',
    headline: 'Fever with your back pain?',
    details: [
      'Fever or feeling very unwell',
      'Especially if your immune system is weak, or you inject drugs',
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
    // Axial spondyloarthritis.
    id: 'inflammatory',
    headline: 'Morning stiffness that eases as you move?',
    details: [
      'Back pain for more than 3 months that began before age 45',
      'Stiff for more than 30 minutes in the morning, better with movement',
      'Often waking you in the second half of the night',
    ],
    urgency: 'gp',
    referralCopy: 'Book an appointment with your GP.',
  },
  {
    // Nerve root pain (sciatica).
    id: 'neuro',
    headline: 'Pain, tingling or weakness below the knee?',
    details: [
      'Pain spreading down one leg below the knee',
      'With numbness, tingling or weakness in the leg or foot',
    ],
    urgency: 'doctor',
    referralCopy: 'See a doctor before starting exercises.',
  },
]

const exclusions: ExclusionQuestion[] = [
  {
    id: 'surgery',
    headline: 'Back surgery recently?',
    details: ['In the last few months'],
    outcomeCopy: "Follow your surgeon's rehab protocol.",
  },
  {
    id: 'pregnancy',
    headline: 'Pregnant, or had a baby in the last 3 months?',
    details: [],
    outcomeCopy:
      'Pregnancy changes which exercises suit you. A physiotherapist in pregnancy and pelvic health can tailor them.',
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

// From gentle movement to strength, as general exercise for non-specific low
// back pain: keeping active matters more than any one exercise.
const levels: Level[] = [
  {
    number: 1,
    name: 'Gentle movement',
    frequency: 'daily',
    reducedLoad: '1 × 10, smaller movements, shorter walks',
    exercises: [
      {
        id: 'pelvic-tilt',
        name: 'Pelvic tilt',
        dosage: '2 × 10.',
        cue: 'Lying on your back, knees bent, gently flatten your back into the floor, then let it arch a little.',
      },
      {
        id: 'cat-camel',
        name: 'Cat and camel',
        dosage: '2 × 10.',
        cue: 'On hands and knees, slowly round your back up, then let it dip, only as far as is comfortable.',
      },
      {
        id: 'walk',
        name: 'Walk',
        dosage: '10–20 minutes.',
        cue: 'At a comfortable pace. Several short walks are fine.',
      },
    ],
  },
  {
    number: 2,
    name: 'Light load',
    frequency: 'every other day',
    reducedLoad: '2 × 8 with shorter holds',
    exercises: [
      {
        id: 'glute-bridge',
        name: 'Glute bridge',
        dosage: '3 × 12–15.',
        cue: 'Lying on your back, knees bent, lift your hips until your body is straight from shoulders to knees.',
      },
      {
        id: 'bird-dog',
        name: 'Bird dog',
        dosage: '3 × 8 each side, 5 s each.',
        cue: 'On hands and knees, reach one arm and the opposite leg out, keeping your back still.',
      },
      {
        id: 'side-plank-knees',
        name: 'Side plank on your knees',
        dosage: '3 × 15–20 s each side.',
        cue: 'On your side, knees bent, lift your hips so your body is straight from head to knees.',
      },
    ],
  },
  {
    number: 3,
    name: 'Progressive load',
    frequency: 'every other day',
    reducedLoad: '3 × 6–8 with less weight',
    exercises: [
      {
        id: 'hip-hinge',
        name: 'Hip hinge with a weight',
        dosage: '3 × 8–10.',
        cue: 'Holding a weight, push your hips back with a long back, then stand up tall.',
      },
      {
        id: 'goblet-squat',
        name: 'Squat to a chair, holding a weight',
        dosage: '3 × 8–10.',
        cue: 'Weight held at your chest, sit back to touch the chair, then stand up.',
      },
      {
        id: 'side-plank',
        name: 'Side plank',
        dosage: '3 × 20–30 s each side.',
        cue: 'On your elbow and feet, lift your hips so your body is in one straight line.',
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

export const lumbar: Region = {
  id: 'lumbar',
  name: 'Lower back',
  redFlags,
  exclusions,
  irritabilityQuestions,
  irritabilityTitle: 'How is the back behaving?',
  levels,
  startingLevel,
  startingLevelNote: 'Level 3 if Level 2 feels easy',
  checkInThresholds,
  allSetsQuestion: 'Completed all sets with smooth, controlled movement?',
  planNote:
    'Keep moving: walking and your normal activities help. No improvement after about 6 weeks? Get an in-person assessment.',
  exerciseStopLine:
    'Numbness around your bottom or bladder changes: get help straight away. Pain or tingling spreading down the leg: stop and get it checked.',
  checkInMessages: {
    up: 'Good news: the back is responding, so the plan moves to the next step.',
    stay: 'Same level for now. The back is settling, and that is the aim at this stage.',
    reduceLoad:
      'A small flare: the load is reduced for this week to let the back settle down.',
    restoreLoad:
      'The back has settled back down, so the normal load for this level is back on.',
    down: 'We step back a level for now. Easier exercises while the back recovers.',
  },
}
