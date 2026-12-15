// TEST ONLY. Not clinical content and never registered in the app.
//
// A fake midline region that reuses the real `neck` id, so the body map
// accepts it with side 'center'. Every number is deliberately different from
// the shoulder (2 red flags instead of 5, 2 irritability questions instead of
// 3, other thresholds, other starting levels). If a test using it passes, the
// flow and the engine read everything from the region and nothing is
// hard-coded for the shoulder.

import type { Region } from '../domain/types'

export const fakeNeck: Region = {
  id: 'neck',
  name: 'Fake neck (test only)',
  redFlags: [
    {
      id: 'fake-flag-a',
      headline: 'Fake red flag A?',
      details: ['Fake detail A'],
      urgency: 'emergency',
      referralCopy: 'Fake referral A.',
      evidence: { kind: 'scope', note: 'Test only.' },
    },
    {
      id: 'fake-flag-b',
      headline: 'Fake red flag B?',
      details: [],
      urgency: 'gp',
      referralCopy: 'Fake referral B.',
      evidence: { kind: 'scope', note: 'Test only.' },
    },
  ],
  exclusions: [
    {
      id: 'fake-exclusion',
      headline: 'Fake exclusion?',
      details: [],
      outcomeCopy: 'Fake out-of-scope copy.',
      evidence: { kind: 'scope', note: 'Test only.' },
    },
  ],
  irritabilityQuestions: [
    {
      id: 'fake-irritability-a',
      question: 'Fake irritability question A?',
      options: [
        { label: 'High A', level: 'high' },
        { label: 'Low A', level: 'low' },
      ],
    },
    {
      id: 'fake-irritability-b',
      question: 'Fake irritability question B?',
      options: [
        { label: 'High B', level: 'high' },
        { label: 'Low B', level: 'low' },
      ],
    },
  ],
  irritabilityTitle: 'Fake irritability title',
  levels: ([1, 2, 3] as const).map((number) => ({
    number,
    name: `Fake level ${number}`,
    frequency: 'Fake frequency',
    reducedLoad: 'Fake reduced load',
    exercises: [
      {
        id: `fake-exercise-${number}`,
        name: `Fake exercise ${number}`,
        dosage: '1 × 1',
        cue: 'Fake cue.',
      },
    ],
  })),
  startingLevel: { high: 1, moderate: 2, low: 3 },
  startingLevelNote: 'Fake starting-level note',
  checkInThresholds: { flarePain: 6, goodResponsePain: 1 },
  allSetsQuestion: 'Fake all-sets question?',
  planNote: 'Fake plan note',
  exerciseStopLine: 'Fake stop line',
  checkInMessages: {
    up: 'Fake up',
    stay: 'Fake stay',
    reduceLoad: 'Fake reduce load',
    restoreLoad: 'Fake restore load',
    down: 'Fake down',
  },
}
