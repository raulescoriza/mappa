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
import { sources, systemicEvidence } from '../sources'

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
    evidence: { kind: 'guideline', ...sources.ifompt2023 },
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
    evidence: {
      kind: 'paper',
      ...sources.canadianCSpine2001,
      deviation:
        'Uses only the dangerous-mechanism criterion, in lay words. Leaves out age 65 or over and the examination steps, which need a clinician.',
    },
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
    evidence: {
      kind: 'guideline',
      ...sources.niceNg240,
      deviation:
        'NICE strongly suspects meningitis with fever, headache, neck stiffness and altered consciousness. Mappa asks for the first three, so it is more sensitive; rash and light hurting the eyes are listed as extra signs.',
    },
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
    evidence: {
      kind: 'clinicalJudgment',
      note: 'Clumsy hands, unsteady walking or symptoms in both arms or legs suggest spinal cord compression. Checked: the Cook et al. 2010 cluster uses examination tests (Hoffmann, Babinski, gait), so it does not support these self-report questions.',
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
    // Cervical radiculopathy.
    id: 'neuro',
    headline: 'Pain, tingling or weakness down one arm?',
    details: [
      'Pain, tingling or numbness spreading down one arm',
      'Or weakness in the arm or hand',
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
    headline: 'Neck surgery recently?',
    details: ['In the last few months'],
    outcomeCopy: "Follow your surgeon's rehab protocol.",
    evidence: {
      kind: 'scope',
      note: "After recent surgery the surgeon's protocol applies. Outside the demo.",
    },
  },
  {
    id: 'dizziness',
    headline: 'Dizzy when you turn or tilt your head?',
    details: [],
    outcomeCopy:
      'Get an in-person assessment: dizziness with neck movement needs a hands-on exam before exercises.',
    evidence: { kind: 'guideline', ...sources.ifompt2023 },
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
        detail: {
          steps: [
            'Lie on your back, knees bent, head on a thin pillow.',
            'Gently nod and draw the chin in, as if making a double chin.',
            'Hold 10 s, then relax.',
          ],
          easier: ['Make the nod smaller.', 'Hold 5 s.'],
          harder: ['Hold 15 s.', 'Do it sitting tall (Level 2).'],
          why: 'It works the deep muscles at the front of the neck, which support the head.',
        },
      },
      {
        id: 'neck-isometrics',
        name: 'Neck holds in four directions (isometric)',
        dosage: '5 × 10 s each direction, light effort.',
        cue: 'Press your head gently into your hand, forwards, back and to each side, without moving it.',
        detail: {
          steps: [
            'Sit tall and put your hand on your forehead.',
            'Press your head gently into the hand without moving. Then the back of the head and each side.',
            'Hold 10 s each way, at light effort.',
          ],
          easier: [
            'Press more gently.',
            'Hold 5 s.',
            'Leave out any direction that hurts more.',
          ],
          harder: ['Press a little harder.', 'Hold 15 s.'],
          why: 'Holds without movement build neck strength without moving into pain.',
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
        id: 'seated-chin-tuck',
        name: 'Chin tuck, sitting tall',
        dosage: '3 × 10, 5 s each.',
        cue: 'Sitting tall, slide the head straight back without tipping it up or down.',
        detail: {
          steps: [
            'Sit tall, eyes looking straight ahead.',
            'Slide your head straight back, without tipping it up or down.',
            'Hold 5 s, then relax.',
          ],
          easier: [
            'Make the movement smaller.',
            'Do it with your back and head against a wall.',
          ],
          harder: [
            'Hold 10 s.',
            'At the end, press the back of your head gently into your hand.',
          ],
          why: 'It trains holding the head over the shoulders when you sit.',
        },
      },
      {
        id: 'band-row',
        name: 'Band row',
        dosage: '3 × 12–15.',
        cue: 'Pull your elbows back and squeeze your shoulder blades together, shoulders down.',
        detail: {
          steps: [
            'Tie the band to a door handle at chest height and hold one end in each hand.',
            'Pull the elbows back close to your sides and squeeze the shoulder blades together, shoulders down.',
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
          why: 'It strengthens the muscles between the shoulder blades, which help hold the neck and shoulders up.',
        },
      },
      {
        id: 'neck-rotation',
        name: 'Neck turns',
        dosage: '2 × 10 each way.',
        cue: 'Sitting tall, turn your head slowly to look over each shoulder, as far as is comfortable.',
        detail: {
          steps: [
            'Sit tall, shoulders relaxed.',
            'Turn your head slowly to look over one shoulder, as far as is comfortable.',
            'Come back to the middle, then turn to the other side.',
          ],
          easier: ['Turn less far.', 'Do 5 each way.'],
          harder: [
            'Hold 3 s at the end of each turn.',
            'Do a gentle chin tuck before you turn.',
          ],
          why: 'Gentle movement keeps the neck from stiffening and helps it feel safe to move.',
        },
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
        detail: {
          steps: [
            'Lie on your back, knees bent.',
            'Tuck the chin, then lift the head just off the pillow.',
            'Hold 10 s, then lower slowly.',
          ],
          easier: ['Hold 5 s.', 'Use a higher pillow.'],
          harder: ['Hold 15 s.', 'Do 6–8 per set.'],
          why: 'It builds endurance in the deep neck muscles that hold your head up.',
        },
      },
      {
        id: 'prone-y-raise',
        name: 'Y raise lying face down',
        dosage: '3 × 10.',
        cue: 'Arms out in a Y, thumbs up, lift the arms a little by drawing the shoulder blades down.',
        detail: {
          steps: [
            'Lie face down, forehead on a folded towel.',
            'Arms out in a Y, thumbs up.',
            'Draw the shoulder blades down and lift the arms a little. Hold 2 s, lower slowly.',
          ],
          easier: [
            'Lift one arm at a time.',
            'Do it standing, sliding the arms up a wall.',
          ],
          harder: ['Hold a light weight in each hand.', 'Hold 5 s at the top.'],
          why: 'It strengthens the lower muscles of the shoulder blade, which take strain off the neck.',
        },
      },
      {
        id: 'shrug',
        name: 'Shoulder shrug with weights',
        dosage: '3 × 10–12.',
        cue: 'Holding a weight in each hand, lift the shoulders towards the ears, then lower slowly.',
        detail: {
          steps: [
            'Stand tall, a weight in each hand, arms by your sides.',
            'Lift the shoulders straight up towards the ears.',
            'Lower slowly, over 3 s.',
          ],
          easier: ['Use lighter weights.', 'Lift less high.'],
          harder: ['Use heavier weights.', 'Hold 2 s at the top.'],
          why: 'It strengthens the upper shoulder muscles, which carry your arms and support the neck.',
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
