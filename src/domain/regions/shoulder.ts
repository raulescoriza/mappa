// ALL shoulder clinical content, confirmed by Raúl, from his clinical practice.
//
// Scope: load-related shoulder pain. Recent surgery and a stiff / frozen
// shoulder are screened out.
// The engine reads thresholds from here; nothing clinical is hard-coded elsewhere.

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
    id: 'trauma',
    headline: "Fall or blow, and now the arm looks wrong or won't lift?",
    details: [
      'It started after a fall or a blow',
      "And the shoulder looks deformed, or you can't lift the arm",
    ],
    urgency: 'urgent',
    referralCopy: 'Go to A&E / urgent care today.',
    evidence: {
      kind: 'guideline',
      ...sources.bess2015,
      deviation:
        'BESS lists an unreduced dislocation and an acute traumatic cuff tear. Mappa asks one lay question for both and sends to A&E the same day.',
    },
  },
  {
    id: 'cardiac',
    headline: 'Does effort bring on chest pain or breathlessness too?',
    details: [
      'The pain comes on with exertion',
      'Together with chest pain, shortness of breath or a cold sweat',
    ],
    urgency: 'emergency',
    referralCopy: 'Call the emergency number (112) now.',
    evidence: {
      kind: 'clinicalJudgment',
      note: 'Exertional shoulder pain with chest pain or breathlessness can be cardiac. Not in BESS 2015; standard medical screening.',
    },
  },
  {
    id: 'infection',
    headline: 'Fever, or a red, hot, swollen shoulder?',
    details: [],
    urgency: 'urgent',
    referralCopy: 'See a doctor today.',
    evidence: { kind: 'guideline', ...sources.bess2015 },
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
    headline: 'Tingling, numbness or weakness in the arm?',
    details: [
      'Tingling or numbness spreading down the arm',
      'Or weakness that is getting worse',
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
    headline: 'Shoulder surgery recently?',
    details: ['In the last few months'],
    outcomeCopy: "Follow your surgeon's rehab protocol.",
    evidence: {
      kind: 'scope',
      note: "After recent surgery the surgeon's protocol applies. Outside the demo.",
    },
  },
  {
    id: 'passiveRom',
    headline: 'Very stiff, even when someone else moves it?',
    details: [
      'Movement is very limited even when someone else moves your arm',
      'Especially turning it outwards',
    ],
    outcomeCopy:
      'Get an in-person assessment: this needs a hands-on exam (possible stiff / frozen shoulder).',
    evidence: {
      kind: 'guideline',
      ...sources.bessFrozenShoulder2015,
      deviation:
        'BESS diagnoses frozen shoulder by a disproportionate loss of passive external rotation on examination. Mappa asks the person whether movement stays very limited when someone else moves the arm, and refers for that examination.',
    },
  },
]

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

const levels: Level[] = [
  {
    number: 1,
    name: 'Isometrics',
    frequency: 'daily',
    reducedLoad: '5 × 20 s at lighter effort',
    exercises: [
      {
        id: 'wall-external-rotation',
        name: 'Wall external rotation (isometric)',
        dosage: '5 × 30 s at submaximal effort, no more than mild discomfort.',
        cue: 'Elbow bent at 90° against your side, press the back of your hand into a wall without moving.',
        detail: {
          steps: [
            'Stand side-on to a wall, sore arm nearest, elbow bent to 90° at your side.',
            'Press the back of your hand into the wall at about half effort.',
            'Hold 30 s without the arm moving, breathing normally.',
          ],
          easier: [
            'Press more gently.',
            'Hold 20 s instead of 30.',
            'Put a small rolled towel between elbow and side.',
          ],
          harder: [
            'Hold 45 s.',
            'Hold with the hand turned a little further out from your body.',
          ],
          why: 'A hold without movement can ease pain, and it starts loading the muscles that turn the arm outwards.',
        },
      },
      {
        id: 'wall-abduction',
        name: 'Wall abduction (isometric)',
        dosage: '5 × 30 s.',
        cue: 'Stand side-on to a wall, press the outside of your elbow into it as if lifting the arm sideways.',
        detail: {
          steps: [
            'Stand side-on to a wall, sore arm nearest, elbow bent at your side.',
            'Press the outside of the elbow into the wall, as if lifting the arm sideways.',
            'Hold 30 s at about half effort, shoulder relaxed, not shrugged.',
          ],
          easier: ['Press more gently.', 'Hold 20 s instead of 30.'],
          harder: [
            'Hold 45 s.',
            'Hold with a rolled towel between elbow and side, so the arm starts a little further out.',
          ],
          why: 'It works the muscles that lift the arm sideways, without the movement that usually hurts.',
        },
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
        id: 'band-external-rotation',
        name: 'Band external rotation',
        dosage: '3 × 12–15.',
        cue: 'Elbow tucked to your side, rotate the hand outwards slowly.',
        detail: {
          steps: [
            'Band at elbow height. Stand side-on, sore arm on the far side.',
            'Elbow bent to 90° and kept against your side.',
            'Rotate the hand outwards in 2 s, back in 3 s.',
          ],
          easier: [
            'Use a lighter band.',
            'Make the movement smaller.',
            'Still too much: go back to the wall version (Level 1).',
          ],
          harder: ['Use a stronger band.', 'Take 4–5 s on the way back.'],
          why: 'It strengthens the muscles that keep the shoulder centred when you lift your arm.',
        },
      },
      {
        id: 'band-row',
        name: 'Band row',
        dosage: '3 × 12–15.',
        cue: 'Pull your elbows back and squeeze your shoulder blades together.',
        detail: {
          steps: [
            'Tie the band to a door handle at chest height and hold one end in each hand.',
            'Pull the elbows back close to your sides and squeeze the shoulder blades together.',
            'Pull in 2 s, back in 3 s, without shrugging.',
          ],
          easier: [
            'Use a lighter band.',
            'Stand a step closer to the door.',
            'Still too much: go back to Level 1.',
          ],
          harder: [
            'Use a stronger band.',
            'Hold 2 s with the shoulder blades squeezed.',
          ],
          why: 'It strengthens the muscles around the shoulder blade, which give the shoulder a steady base to move from.',
        },
      },
      {
        id: 'scaption',
        name: 'Scaption to 90°',
        dosage: '3 × 12–15.',
        cue: 'Lift the arms forward at a slight angle, thumbs up, up to shoulder height.',
        detail: {
          steps: [
            'Stand tall, arms by your sides, thumbs pointing up.',
            'Lift the arms forward and a little out to the side, up to shoulder height.',
            'Up in 2 s, down in 3 s, without shrugging.',
          ],
          easier: [
            'Lift without a weight.',
            'Lift only as high as is comfortable.',
            'Still too much: go back to Level 1.',
          ],
          harder: [
            'Hold a light weight or a water bottle.',
            'Take 4–5 s on the way down.',
          ],
          why: 'It trains lifting the arm in the angle where the shoulder works most comfortably.',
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
        id: 'progressive-external-rotation',
        name: 'Heavier band or dumbbell external rotation',
        dosage: '3 × 6–8.',
        cue: 'Elbow tucked to your side, rotate the hand outwards slowly.',
        detail: {
          steps: [
            'Use a stronger band than at Level 2, or lie on your good side with a light dumbbell.',
            'Elbow bent to 90° and kept against your side.',
            'Rotate the hand outwards in 2 s, back in 3 s.',
          ],
          easier: ['Use the Level 2 band.', 'Make the movement smaller.'],
          harder: ['Add a little weight.', 'Take 4–5 s on the way back.'],
          why: 'Heavier, slower work builds the strength the shoulder needs for everyday tasks and sport.',
        },
      },
      {
        id: 'overhead-press',
        name: 'Light overhead press',
        dosage: '3 × 6–8.',
        cue: 'Press up without shrugging; stop before pain rises.',
        detail: {
          steps: [
            'Sit or stand tall, a light weight in each hand at shoulder height.',
            'Press up until the arms are almost straight, without shrugging or arching your back.',
            'Lower in 3 s.',
          ],
          easier: [
            'Use lighter weights.',
            'Press only up to head height.',
            'Sit with your back supported.',
          ],
          harder: [
            'Use slightly heavier weights.',
            'Stand and press one arm at a time.',
          ],
          why: 'It builds strength for reaching above your head, the movement that most often hurts with this problem.',
        },
      },
      {
        id: 'incline-push-up',
        name: 'Incline push-up',
        dosage: '3 × 6–8.',
        cue: 'Hands on a table or wall, body in a straight line.',
        detail: {
          steps: [
            'Hands on a sturdy table, a little wider than your shoulders.',
            'Body in a straight line from head to heels.',
            'Bend the elbows to bring your chest close, then push back up.',
          ],
          easier: ['Use a wall instead of a table.', 'Bend the elbows less.'],
          harder: [
            'Use a lower surface, such as a low bench.',
            'Lower in 3 s.',
          ],
          why: 'It strengthens pushing while the shoulder blade moves freely on the ribs.',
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

export const shoulder: Region = {
  id: 'shoulder',
  name: 'Shoulder',
  redFlags,
  exclusions,
  irritabilityQuestions,
  irritabilityTitle: 'How is the shoulder behaving?',
  levels,
  startingLevel,
  startingLevelNote: 'Level 3 if Level 2 feels easy',
  checkInThresholds,
  allSetsQuestion: 'Completed all sets without shrugging the shoulder?',
  planNote: 'No improvement after about 6 weeks? Get an in-person assessment.',
  exerciseStopLine:
    'Sharp pain, catching, or pain spreading down the arm: stop and get it checked.',
  checkInMessages: {
    up: 'Good news: the shoulder is responding, so the plan moves to the next step.',
    stay: 'Same level for now. The shoulder is settling, and that is the aim at this stage.',
    reduceLoad:
      'A small flare: the load is reduced for this week to let the shoulder settle down.',
    restoreLoad:
      'The shoulder has settled back down, so the normal load for this level is back on.',
    down: 'We step back a level for now. Easier exercises while the shoulder recovers.',
  },
}
