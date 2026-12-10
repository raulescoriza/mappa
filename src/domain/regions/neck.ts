// ALL neck clinical content, reviewed by Raúl (Dec 2026) as the base pilot.
// Nothing clinical is hard-coded elsewhere.
//
// Scope: non-specific, load-related neck pain (for example from posture or
// desk work). Injury, signs of a stroke, meningitis, spinal cord compression,
// recent surgery and dizziness on turning the head are screened out.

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
    // Possible artery or stroke problem (cervical arterial dysfunction):
    // the "5 Ds and 3 Ns".
    id: 'arterial',
    headline: 'Sudden severe neck pain or headache, with other signs?',
    details: [
      'Sudden, severe neck pain or headache, unlike any before',
      'With dizziness, double vision, trouble speaking or swallowing, a numb face, or falling without warning',
    ],
    urgency: 'emergency',
    referralCopy: 'Call the emergency number (112) now.',
  },
  {
    // Adapted for patients from the Canadian C-spine rule (high-risk injury).
    id: 'trauma',
    headline: 'Neck pain after a crash, a bad fall or a head injury?',
    details: [
      'A car or bike crash, a fall from a height or down stairs, or a blow to the head',
    ],
    urgency: 'urgent',
    referralCopy:
      'Go to A&E / urgent care today. Keep your neck still and call the emergency number (112) if your arms tingle or feel weak.',
  },
  {
    id: 'meningitis',
    headline: 'Fever with a stiff neck and headache?',
    details: [
      'Fever, a stiff neck and a headache',
      'Especially with a rash, or if light hurts your eyes',
    ],
    urgency: 'emergency',
    referralCopy: 'Call the emergency number (112) now.',
  },
  {
    // Cervical myelopathy: spinal cord compression.
    id: 'myelopathy',
    headline: 'Clumsy hands or unsteady walking?',
    details: [
      'Your hands are getting clumsy (buttons, writing)',
      'Or your walking is getting unsteady',
      'Or tingling in both arms or both legs',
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
    // Cervical radiculopathy.
    id: 'neuro',
    headline: 'Pain, tingling or weakness down one arm?',
    details: [
      'Pain, tingling or numbness spreading down one arm',
      'Or weakness in the arm or hand',
    ],
    urgency: 'doctor',
    referralCopy: 'See a doctor before starting exercises.',
  },
]

const exclusions: ExclusionQuestion[] = [
  {
    id: 'surgery',
    headline: 'Neck surgery recently?',
    details: ['In the last few months'],
    outcomeCopy: "Follow your surgeon's rehab protocol.",
  },
  {
    id: 'dizziness',
    headline: 'Dizzy when you turn or tilt your head?',
    details: [],
    outcomeCopy:
      'Get an in-person assessment: dizziness with neck movement needs a hands-on exam before exercises.',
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

// Deep neck flexor endurance and shoulder blade strength, as in the exercise
// programmes for non-specific neck pain.
const levels: Level[] = [
  {
    number: 1,
    name: 'Gentle control',
    frequency: 'daily',
    reducedLoad: '5 × 5 s holds, smaller movements',
    exercises: [
      {
        id: 'chin-tuck',
        name: 'Chin tuck',
        dosage: '10 × 10 s.',
        cue: 'Lying on your back, gently nod and draw the chin in, as if making a double chin.',
      },
      {
        id: 'neck-isometrics',
        name: 'Neck holds in four directions (isometric)',
        dosage: '5 × 10 s each direction, light effort.',
        cue: 'Press your head gently into your hand, forwards, back and to each side, without moving it.',
      },
    ],
  },
  {
    number: 2,
    name: 'Light load',
    frequency: 'every other day',
    reducedLoad: '2 × 10 with a lighter band',
    exercises: [
      {
        id: 'seated-chin-tuck',
        name: 'Chin tuck, sitting tall',
        dosage: '3 × 10, 5 s each.',
        cue: 'Sitting tall, slide the head straight back without tipping it up or down.',
      },
      {
        id: 'band-row',
        name: 'Band row',
        dosage: '3 × 12–15.',
        cue: 'Pull your elbows back and squeeze your shoulder blades together, shoulders down.',
      },
      {
        id: 'neck-rotation',
        name: 'Neck turns',
        dosage: '2 × 10 each way.',
        cue: 'Sitting tall, turn your head slowly to look over each shoulder, as far as is comfortable.',
      },
    ],
  },
  {
    number: 3,
    name: 'Progressive load',
    frequency: 'every other day',
    reducedLoad: '3 × 8 with less weight or a shorter hold',
    exercises: [
      {
        id: 'head-lift',
        name: 'Chin tuck with head lift',
        dosage: '3 × 5, 10 s each.',
        cue: 'Lying on your back, tuck the chin, then lift the head just off the pillow and hold.',
      },
      {
        id: 'prone-y-raise',
        name: 'Y raise lying face down',
        dosage: '3 × 10.',
        cue: 'Arms out in a Y, thumbs up, lift the arms a little by drawing the shoulder blades down.',
      },
      {
        id: 'shrug',
        name: 'Shoulder shrug with weights',
        dosage: '3 × 10–12.',
        cue: 'Holding a weight in each hand, lift the shoulders towards the ears, then lower slowly.',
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

export const neck: Region = {
  id: 'neck',
  name: 'Neck',
  redFlags,
  exclusions,
  irritabilityQuestions,
  irritabilityTitle: 'How is the neck behaving?',
  levels,
  startingLevel,
  startingLevelNote: 'Level 3 if Level 2 feels easy',
  checkInThresholds,
  allSetsQuestion: 'Completed all sets without the chin poking forwards?',
  planNote:
    'Change position often at a desk. No improvement after about 6 weeks? Get an in-person assessment.',
  exerciseStopLine:
    'Dizziness, pain or tingling spreading down the arm, or a sudden bad headache: stop and get it checked.',
  checkInMessages: {
    up: 'Good news: the neck is responding, so the plan moves to the next step.',
    stay: 'Same level for now. The neck is settling, and that is the aim at this stage.',
    reduceLoad:
      'A small flare: the load is reduced for this week to let the neck settle down.',
    restoreLoad:
      'The neck has settled back down, so the normal load for this level is back on.',
    down: 'We step back a level for now. Easier exercises while the neck recovers.',
  },
}
