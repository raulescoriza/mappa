// ALL ankle clinical content, reviewed by Raúl (Dec 2026) as the base pilot.
// Nothing clinical is hard-coded elsewhere.
//
// Scope: load-related pain in the Achilles tendon (Achilles tendinopathy).
// Ankle sprains are left out of this demo for now (Raúl's call: a different
// programme). Fractures, a torn Achilles tendon and recent surgery are
// screened out too.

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
import { caudaEquinaEvidence, sources, systemicEvidence } from '../sources'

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
    evidence: caudaEquinaEvidence(true),
  },
  {
    // Adapted for patients from the Ottawa ankle rules (weight bearing only:
    // the bone tenderness criteria need an examiner).
    id: 'trauma',
    headline: "After a fall or twist, you couldn't walk on it?",
    details: [
      'After a fall, a blow or a twisted ankle',
      "You couldn't take 4 steps on the leg straight after, and still can't",
    ],
    urgency: 'urgent',
    referralCopy: 'Go to A&E / urgent care today.',
    evidence: {
      kind: 'paper',
      ...sources.ottawaAnkle2003,
      deviation:
        'Uses only the weight-bearing criterion (4 steps straight after and now). Leaves out bone tenderness at the malleoli, navicular and fifth metatarsal, which needs an examination.',
    },
  },
  {
    // Achilles tendon rupture.
    id: 'achillesRupture',
    headline: 'A sudden snap or kick at the back of the heel?',
    details: [
      'It felt like being kicked or hit at the back of the heel, or you heard a pop',
      "And now you can't push up onto tiptoe on that leg",
    ],
    urgency: 'urgent',
    referralCopy: 'Go to A&E / urgent care today.',
    evidence: {
      kind: 'clinicalJudgment',
      note: 'A felt or heard snap at the back of the heel with loss of push-off suggests an Achilles rupture. Source still to check: AAOS guideline on acute Achilles rupture (2010).',
    },
  },
  {
    id: 'dvt',
    headline: 'Is your calf swollen, warm and painful?',
    details: ['Especially after surgery, a long journey or bed rest'],
    urgency: 'urgent',
    referralCopy:
      'See a doctor today. Call the emergency number (112) if you are also short of breath or have chest pain.',
    evidence: {
      kind: 'guideline',
      ...sources.niceNg158,
      deviation:
        "NICE uses the Wells score and asks for an ultrasound or D-dimer result within 4 hours. Mappa asks the person's own signs (swollen, warm, painful calf) and sends to a doctor the same day.",
    },
  },
  {
    // Septic arthritis, and Charcot foot in people with diabetes.
    id: 'infection',
    headline: 'Fever, or a red, hot, swollen ankle or foot?',
    details: ['Without having injured it', 'Especially if you have diabetes'],
    urgency: 'urgent',
    referralCopy: 'See a doctor today.',
    evidence: {
      kind: 'guideline',
      ...sources.niceNg19,
      deviation:
        'NICE refers suspected acute Charcot foot (red, warm, swollen) within 1 working day, and limb-threatening infection immediately. Mappa asks for any red, hot, swollen ankle or foot and sends to a doctor the same day, which is stricter. The other regions still rest on clinical judgment for infection.',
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
    headline: 'Numbness, tingling or weakness in the leg?',
    details: [
      'Numbness, tingling or weakness in the leg or foot',
      'Or back pain spreading down the leg',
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
    headline: 'Surgery, a fracture, a cast or a boot recently?',
    details: ['On this ankle or foot, in the last few months'],
    outcomeCopy: "Follow your surgeon's or doctor's rehab protocol.",
    evidence: {
      kind: 'scope',
      note: "After recent surgery, a fracture, a cast or a boot the surgeon's or doctor's protocol applies. Outside the demo.",
    },
  },
  {
    id: 'sprain',
    headline: 'Did it start with a twisted ankle?',
    details: ['A sprain, or rolling the ankle over'],
    outcomeCopy:
      'Ankle sprains need a different plan, which this demo does not cover yet. Get an in-person assessment.',
    evidence: {
      kind: 'scope',
      note: 'The demo covers Achilles tendinopathy only; ankle sprains need a different plan.',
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

// Progressive calf loading, from holds to slow single-leg raises, as in the
// exercise programmes for Achilles tendinopathy.
const levels: Level[] = [
  {
    number: 1,
    name: 'Isometrics',
    frequency: 'daily',
    reducedLoad: '5 × 20 s at lighter effort',
    exercises: [
      {
        id: 'calf-raise-hold',
        name: 'Calf raise hold (isometric)',
        dosage: '5 × 30–45 s, no more than mild discomfort.',
        cue: 'Standing on both feet, holding a counter, lift the heels a little and hold.',
        detail: {
          steps: [
            'Stand on both feet, holding a counter.',
            'Lift the heels a little off the floor.',
            'Hold 30–45 s, weight evenly on both feet.',
          ],
          easier: ['Lift the heels less.', 'Hold 20 s.'],
          harder: ['Hold 60 s.', 'Hold with the heels higher.'],
          why: 'A hold without movement often eases Achilles pain, and it starts loading the tendon.',
        },
      },
      {
        id: 'seated-calf-hold',
        name: 'Seated calf raise hold (isometric)',
        dosage: '5 × 30 s.',
        cue: 'Sitting, knees bent, a weight or your hands pressing down on the knees, lift the heels and hold.',
        detail: {
          steps: [
            'Sit with the knees bent at 90°, feet flat.',
            'Press down on your knees with your hands or a weight.',
            'Lift the heels and hold 30 s.',
          ],
          easier: ['Press down more gently.', 'Hold 20 s.'],
          harder: ['Hold 45 s.', 'Hold with the heels higher.'],
          why: 'With the knee bent, it works the deeper calf muscle (soleus), which carries much of the load when you walk and run.',
        },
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
        id: 'double-calf-raise',
        name: 'Calf raise on both feet',
        dosage: '3 × 15.',
        cue: 'Holding a counter, rise onto the balls of both feet, then lower slowly.',
        detail: {
          steps: [
            'Stand holding a counter, feet hip-width apart.',
            'Rise onto the balls of both feet in 2 s.',
            'Lower slowly, over 3 s.',
          ],
          easier: [
            'Rise only halfway.',
            'Do fewer repetitions per set.',
            'Still too much: go back to Level 1.',
          ],
          harder: [
            'Put more weight on the sore leg.',
            'Hold a weight in one hand.',
          ],
          why: 'Slow calf raises load the Achilles tendon, so it gets stronger and less sensitive.',
        },
      },
      {
        id: 'seated-calf-raise',
        name: 'Seated calf raise',
        dosage: '3 × 15.',
        cue: 'Sitting, knees bent, a weight on the knees, rise onto the balls of the feet and lower slowly.',
        detail: {
          steps: [
            'Sit with the knees bent at 90°, a weight or a heavy bag on your knees.',
            'Rise onto the balls of the feet.',
            'Lower slowly, over 3 s.',
          ],
          easier: ['Use less weight.', 'Rise only halfway.'],
          harder: ['Use a heavier weight.', 'Pause 2 s at the top.'],
          why: 'It strengthens the soleus, the deeper calf muscle, with the knee bent.',
        },
      },
    ],
  },
  {
    number: 3,
    name: 'Progressive load',
    frequency: 'every other day',
    reducedLoad: '3 × 8 on both feet',
    exercises: [
      {
        id: 'single-calf-raise',
        name: 'Single-leg calf raise',
        dosage: '3 × 10–15 each leg.',
        cue: 'Rise as high as you can on one foot, then lower slowly over 3 seconds.',
        detail: {
          steps: [
            'Stand on the sore leg, holding a counter for balance.',
            'Rise as high as you can on the ball of the foot.',
            'Lower slowly, over 3 s.',
          ],
          easier: [
            'Push a little with the other foot.',
            'Still too much: go back to calf raises on both feet (Level 2).',
          ],
          harder: [
            'Hold a weight in one hand.',
            'Wear a backpack with some weight in it.',
          ],
          why: 'It loads the tendon with your full body weight, close to what fast walking and running ask of it.',
        },
      },
      {
        id: 'step-calf-raise',
        name: 'Calf raise on a step',
        dosage: '3 × 10–12.',
        cue: 'Balls of the feet on a step, rise up, then lower slowly, heels a little below the step.',
        detail: {
          steps: [
            'Stand with the balls of both feet on a step, holding a rail.',
            'Rise up onto your toes.',
            'Lower slowly, letting the heels drop a little below the step.',
          ],
          easier: [
            'Stop when the heels are level with the step.',
            'Do it on flat floor.',
          ],
          harder: ['Do it on one leg.', 'Hold a weight in one hand.'],
          why: 'Lowering below the step works the calf and the tendon through a longer range, which they need for running and jumping.',
        },
      },
      {
        id: 'weighted-seated-calf-raise',
        name: 'Seated calf raise, heavier',
        dosage: '3 × 8–12.',
        cue: 'As before, with a heavier weight on the knees: 3 seconds up, 3 seconds down.',
        detail: {
          steps: [
            'Sit with the knees bent at 90°, a heavier weight on your knees than at Level 2.',
            'Rise onto the balls of the feet in 3 s.',
            'Lower in 3 s.',
          ],
          easier: ['Use the Level 2 weight.', 'Do fewer repetitions per set.'],
          harder: ['Add more weight.', 'Do one leg at a time.'],
          why: 'Heavy, slow work makes the soleus and the tendon strong enough for running and jumping.',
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

// The general rule for every region (Raúl, Dec 2026).
const checkInThresholds: CheckInThresholds = {
  flarePain: 4,
  goodResponsePain: 3,
}

export const ankle: Region = {
  id: 'ankle',
  name: 'Ankle',
  redFlags,
  exclusions,
  irritabilityQuestions,
  irritabilityTitle: 'How is the ankle behaving?',
  levels,
  startingLevel,
  startingLevelNote: 'Level 3 if Level 2 feels easy',
  checkInThresholds,
  allSetsQuestion: 'Completed all sets with the heel rising straight up?',
  planNote: 'No improvement after about 6 weeks? Get an in-person assessment.',
  exerciseStopLine:
    'Sharp pain, a pop at the back of the heel, or new swelling: stop and get it checked.',
  checkInMessages: {
    up: 'Good news: the ankle is responding, so the plan moves to the next step.',
    stay: 'Same level for now. The ankle is settling, and that is the aim at this stage.',
    reduceLoad:
      'A small flare: the load is reduced for this week to let the ankle settle down.',
    restoreLoad:
      'The ankle has settled back down, so the normal load for this level is back on.',
    down: 'We step back a level for now. Easier exercises while the ankle recovers.',
  },
}
