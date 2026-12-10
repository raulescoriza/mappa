// ALL hip clinical content, reviewed and confirmed by Raúl (Dec 2026) as the
// base pilot. Nothing clinical is hard-coded elsewhere.
//
// Scope: non-traumatic, load-related hip pain in adults (for example pain on
// the outside of the hip from the gluteal tendons, or early hip
// osteoarthritis). Fractures, infection, recent surgery and a hip that
// catches or locks are screened out.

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
    // Cauda equina syndrome: an emergency whatever the region the pain is in.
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
    // A fall followed by not being able to bear weight is a hip fracture until
    // proven otherwise, especially in older adults.
    id: 'trauma',
    headline: "After a fall, can't put weight on the leg?",
    details: [
      'It started after a fall or a blow',
      "And you can't stand or walk on the leg, or it looks shorter or turned out",
    ],
    urgency: 'urgent',
    referralCopy: 'Go to A&E / urgent care today.',
  },
  {
    id: 'infection',
    headline: 'Fever, and the hip hurts too much to move?',
    details: [
      'Fever or feeling very unwell',
      'And the hip hurts too much to move or put weight on, without an injury',
    ],
    urgency: 'urgent',
    referralCopy: 'See a doctor today.',
  },
  {
    id: 'dvt',
    headline: 'Is your calf swollen, warm and painful?',
    details: ['Especially after surgery, a long journey or bed rest'],
    urgency: 'urgent',
    referralCopy:
      'See a doctor today. Call the emergency number (112) if you are also short of breath or have chest pain.',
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
    // Avascular necrosis of the femoral head: risk factors plus groin pain
    // with no clear cause.
    id: 'avn',
    headline: 'Steroid tablets or heavy drinking, and groin pain?',
    details: [
      'You take, or have taken, steroid tablets for months',
      'Or you drink heavily',
      'And deep groin pain came on without a clear reason',
    ],
    urgency: 'gp',
    referralCopy: 'Book an appointment with your GP or an orthopaedic doctor.',
  },
  {
    id: 'neuro',
    headline: 'Numbness, tingling or weakness in the leg?',
    details: [
      'Numbness, tingling or weakness in the leg or foot',
      'Or back pain spreading down the leg',
    ],
    urgency: 'doctor',
    referralCopy: 'See a doctor before starting exercises.',
  },
]

const exclusions: ExclusionQuestion[] = [
  {
    id: 'surgery',
    headline: 'Hip surgery recently?',
    details: ['Including a hip replacement, in the last few months'],
    outcomeCopy: "Follow your surgeon's rehab protocol.",
  },
  {
    id: 'mechanical',
    headline: 'Does the hip catch, lock or give way?',
    details: [
      'A sharp catch or lock deep in the groin with some movements',
      'Or the leg gives way under you',
    ],
    outcomeCopy:
      'Get an in-person assessment: this needs a hands-on exam (possible labral or joint problem).',
  },
  {
    id: 'backReferral',
    headline: 'Does the pain start in your lower back?',
    details: [
      'The pain is mainly in the lower back or buttock',
      'And spreads down to the hip or the back of the thigh',
    ],
    outcomeCopy:
      'This may come from your lower back rather than the hip. Get an in-person assessment to find the source.',
  },
]

// Same irritability questions as the shoulder and the knee: rest pain, night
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

// Hip strengthening without positions that squeeze the tendons on the outside
// of the hip (crossing the legs, lying on the painful side, deep side-lying
// lifts), as in the education + exercise programme for gluteal tendinopathy.
const levels: Level[] = [
  {
    number: 1,
    name: 'Isometrics',
    frequency: 'daily',
    reducedLoad: '5 × 20 s at lighter effort',
    exercises: [
      {
        id: 'standing-isometric-abduction',
        name: 'Standing hip abduction against a wall (isometric)',
        dosage: '5 × 30–45 s, no more than mild discomfort.',
        cue: 'Stand side-on to a wall, painful side nearest, and press the outside of the knee gently into it.',
      },
      {
        id: 'bridge-hold',
        name: 'Bridge hold (isometric)',
        dosage: '5 × 20–30 s.',
        cue: 'Lying on your back, knees bent and hip-width apart, lift your hips a little and hold.',
      },
    ],
  },
  {
    number: 2,
    name: 'Light load',
    frequency: 'every other day',
    reducedLoad: '2 × 10 with a smaller range',
    exercises: [
      {
        id: 'sit-to-stand',
        name: 'Sit to stand',
        dosage: '3 × 10–12.',
        cue: 'Stand up from a chair without using your hands, knees apart and in line with your toes.',
      },
      {
        id: 'glute-bridge',
        name: 'Glute bridge',
        dosage: '3 × 12–15.',
        cue: 'Lying on your back, knees bent, lift your hips until your body is straight from shoulders to knees.',
      },
      {
        id: 'standing-hip-abduction',
        name: 'Standing hip abduction',
        dosage: '3 × 12–15 each leg.',
        cue: 'Holding a chair, lift the leg out to the side without leaning your body the other way.',
      },
    ],
  },
  {
    number: 3,
    name: 'Progressive load',
    frequency: 'every other day',
    reducedLoad: '3 × 8–10 with a lower step or a lighter band',
    exercises: [
      {
        id: 'step-up',
        name: 'Step-up',
        dosage: '3 × 8–10 each leg.',
        cue: 'Push through the whole foot on the step and keep your pelvis level.',
      },
      {
        id: 'band-side-step',
        name: 'Side steps with a band',
        dosage: '3 × 10 steps each way.',
        cue: 'Band around the knees, knees slightly bent, step sideways without your feet coming together.',
      },
      {
        id: 'single-leg-bridge',
        name: 'Single-leg bridge',
        dosage: '3 × 8–10 each leg.',
        cue: 'One foot on the floor, the other leg up, lift your hips without them dropping to one side.',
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

export const hip: Region = {
  id: 'hip',
  name: 'Hip',
  redFlags,
  exclusions,
  irritabilityQuestions,
  irritabilityTitle: 'How is the hip behaving?',
  levels,
  startingLevel,
  startingLevelNote: 'Level 3 if Level 2 feels easy',
  checkInThresholds,
  allSetsQuestion:
    'Completed all sets without the pelvis dropping to one side?',
  planNote:
    'Avoid crossing your legs and lying on the painful side while it settles. No improvement after about 6 weeks? Get an in-person assessment.',
  exerciseStopLine:
    'Sharp groin pain, the hip catching or locking, or pain that stops you walking: stop and get it checked.',
  checkInMessages: {
    up: 'Good news: the hip is responding, so the plan moves to the next step.',
    stay: 'Same level for now. The hip is settling, and that is the aim at this stage.',
    reduceLoad:
      'A small flare: the load is reduced for this week to let the hip settle down.',
    restoreLoad:
      'The hip has settled back down, so the normal load for this level is back on.',
    down: 'We step back a level for now. Easier exercises while the hip recovers.',
  },
}
