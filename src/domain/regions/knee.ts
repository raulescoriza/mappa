// ALL knee clinical content. Drafted with an AI agent from published guidance,
// then reviewed and confirmed by Raúl (sources in the PR that added the knee).
// Nothing clinical is hard-coded elsewhere.
//
// Scope: non-traumatic, load-related knee pain (for example patellofemoral
// pain or early knee osteoarthritis). Acute injuries, mechanical symptoms and
// post-operative knees are screened out.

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
    // Adapted for patients from the Ottawa knee rules (weight bearing and
    // flexion to 90° after an injury).
    id: 'trauma',
    headline: 'Did a fall or twist leave you unable to walk on it?',
    details: [
      'After a fall, blow or twisting injury',
      "You couldn't take 4 steps on the leg, or you can't bend the knee to a right angle",
    ],
    urgency: 'urgent',
    referralCopy: 'Go to A&E / urgent care today.',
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
    id: 'infection',
    headline: 'Fever, or a red, hot, swollen knee?',
    details: ['Without having injured it'],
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
    headline: 'Knee surgery recently?',
    details: ['In the last few months'],
    outcomeCopy: "Follow your surgeon's rehab protocol.",
  },
  {
    id: 'mechanical',
    headline: 'Does the knee lock or give way?',
    details: [
      "It gets stuck so you can't straighten it",
      'Or it gives way under you',
    ],
    outcomeCopy:
      'Get an in-person assessment: this needs a hands-on exam (possible meniscus or ligament injury).',
  },
  {
    id: 'acuteSwelling',
    headline: 'Fast swelling after an injury?',
    details: [
      'The knee swelled up within a few hours of a twisting or sports injury',
      'In the last 6 weeks',
    ],
    outcomeCopy:
      'Get an in-person assessment: fast swelling after an injury needs a hands-on exam (possible ligament injury).',
  },
]

// Same irritability questions as the shoulder: rest pain, night pain and how
// long pain lasts after activity are not region-specific.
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

// Knee and hip exercises together, as recommended for patellofemoral pain.
const levels: Level[] = [
  {
    number: 1,
    name: 'Isometrics',
    frequency: 'daily',
    reducedLoad: '5 × 20 s at lighter effort, shallower angle',
    exercises: [
      {
        id: 'wall-sit',
        name: 'Wall sit (isometric)',
        dosage: '5 × 30 s, no more than mild discomfort.',
        cue: 'Back against a wall, knees bent only as far as is comfortable (about 30–60°).',
      },
      {
        id: 'quad-set',
        name: 'Quadriceps set (isometric)',
        dosage: '10 × 10 s.',
        cue: 'Sitting with the leg straight, tighten the front of the thigh to press the back of the knee down.',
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
        cue: 'Stand up from a chair without using your hands, knees in line with your toes.',
      },
      {
        id: 'glute-bridge',
        name: 'Glute bridge',
        dosage: '3 × 12–15.',
        cue: 'Lying on your back, knees bent, lift your hips until your body is straight from shoulders to knees.',
      },
      {
        id: 'side-lying-hip-abduction',
        name: 'Side-lying hip abduction',
        dosage: '3 × 12–15.',
        cue: 'Top leg straight and slightly behind you, toes pointing forward, lift it slowly.',
      },
    ],
  },
  {
    number: 3,
    name: 'Progressive load',
    frequency: 'every other day',
    reducedLoad: '3 × 8–10 with a lower step or less depth',
    exercises: [
      {
        id: 'step-up',
        name: 'Step-up',
        dosage: '3 × 8–10 each leg.',
        cue: 'Push through the whole foot on the step, knee over the middle of the foot.',
      },
      {
        id: 'split-squat',
        name: 'Split squat',
        dosage: '3 × 8–10 each leg.',
        cue: 'Lower the back knee towards the floor, only as deep as is comfortable.',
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

// Same as the shoulder for now. Open question for Raúl: the pain-monitoring
// model often used for knee pain accepts up to 5/10 during exercise.
const checkInThresholds: CheckInThresholds = {
  flarePain: 4,
  goodResponsePain: 3,
}

export const knee: Region = {
  id: 'knee',
  name: 'Knee',
  redFlags,
  exclusions,
  irritabilityQuestions,
  irritabilityTitle: 'How is the knee behaving?',
  levels,
  startingLevel,
  startingLevelNote: 'Level 3 if Level 2 feels easy',
  checkInThresholds,
  allSetsQuestion: 'Completed all sets without the knee caving inwards?',
  planNote: 'No improvement after about 6 weeks? Get an in-person assessment.',
  exerciseStopLine:
    'Sharp pain, the knee locking or giving way, or new swelling: stop and get it checked.',
  checkInMessages: {
    up: 'Good news: the knee is responding, so the plan moves to the next step.',
    stay: 'Same level for now. The knee is settling, and that is the aim at this stage.',
    reduceLoad:
      'A small flare: the load is reduced for this week to let the knee settle down.',
    restoreLoad:
      'The knee has settled back down, so the normal load for this level is back on.',
    down: 'We step back a level for now. Easier exercises while the knee recovers.',
  },
}
