import { describe, expect, it } from 'vitest'

import { redFlagsByUrgency } from './engine'
import { regions } from './regions'
import { engineRules } from './sources'
import type { Evidence, RedFlagUrgency, Region } from './types'

// The safety controls in docs/clinical-safety/hazard-log.md, checked against
// the region data. Each describe block names the hazard it verifies. If one of
// these tests fails, a clinical rule changed: update the hazard log and get
// the change confirmed before changing the test.

function flagIds(region: Region): string[] {
  return region.redFlags.map((flag) => flag.id)
}

const lowerBackAndLowerLimb = ['lumbar', 'hip', 'knee', 'ankle']

describe('HAZ-01: a serious condition is missed because its question is not asked', () => {
  it.each(regions.map((region) => [region.id, region] as const))(
    '%s screens for cancer and for nerve symptoms',
    (_id, region) => {
      expect(flagIds(region)).toEqual(
        expect.arrayContaining(['systemic', 'neuro']),
      )
    },
  )

  it.each(
    regions
      .filter((region) => region.id !== 'neck')
      .map((region) => [region.id, region] as const),
  )('%s screens for infection', (_id, region) => {
    expect(flagIds(region)).toContain('infection')
  })

  it('the neck screens for meningitis, arterial problems and the spinal cord', () => {
    const neck = regions.find((region) => region.id === 'neck')
    expect(neck && flagIds(neck)).toEqual(
      expect.arrayContaining(['meningitis', 'arterial', 'myelopathy']),
    )
  })

  it.each(lowerBackAndLowerLimb)(
    '%s screens for cauda equina as an emergency',
    (id) => {
      const flag = regions
        .find((region) => region.id === id)
        ?.redFlags.find((entry) => entry.id === 'caudaEquina')
      expect(flag?.urgency).toBe('emergency')
    },
  )

  it.each(['hip', 'knee', 'ankle'])('%s screens for a blood clot', (id) => {
    const region = regions.find((entry) => entry.id === id)
    expect(region && flagIds(region)).toContain('dvt')
  })
})

// Every red flag of every region and its urgency, as confirmed. A changed
// urgency, a removed flag or a new one fails here.
const confirmedUrgencies: Record<string, Record<string, RedFlagUrgency>> = {
  neck: {
    arterial: 'emergency',
    trauma: 'urgent',
    meningitis: 'emergency',
    myelopathy: 'urgent',
    systemic: 'gp',
    neuro: 'doctor',
  },
  shoulder: {
    trauma: 'urgent',
    cardiac: 'emergency',
    infection: 'urgent',
    systemic: 'gp',
    neuro: 'doctor',
  },
  elbow: {
    trauma: 'urgent',
    infection: 'urgent',
    systemic: 'gp',
    neuro: 'doctor',
  },
  'wrist-hand': {
    trauma: 'urgent',
    infection: 'urgent',
    inflammatory: 'gp',
    systemic: 'gp',
    neuro: 'doctor',
  },
  lumbar: {
    caudaEquina: 'emergency',
    aorta: 'emergency',
    fracture: 'urgent',
    infection: 'urgent',
    systemic: 'gp',
    inflammatory: 'gp',
    neuro: 'doctor',
  },
  hip: {
    caudaEquina: 'emergency',
    trauma: 'urgent',
    infection: 'urgent',
    dvt: 'urgent',
    systemic: 'gp',
    avn: 'gp',
    neuro: 'doctor',
  },
  knee: {
    caudaEquina: 'emergency',
    trauma: 'urgent',
    dvt: 'urgent',
    infection: 'urgent',
    systemic: 'gp',
    neuro: 'doctor',
  },
  ankle: {
    caudaEquina: 'emergency',
    trauma: 'urgent',
    achillesRupture: 'urgent',
    dvt: 'urgent',
    infection: 'urgent',
    systemic: 'gp',
    neuro: 'doctor',
  },
}

describe('HAZ-02: an urgent problem gets a less urgent referral', () => {
  it('the registry and the confirmed table list the same regions', () => {
    expect(regions.map((region) => region.id).sort()).toEqual(
      Object.keys(confirmedUrgencies).sort(),
    )
  })

  it.each(regions.map((region) => [region.id, region] as const))(
    '%s red flags keep their confirmed urgency',
    (id, region) => {
      const urgencies = Object.fromEntries(
        region.redFlags.map((flag) => [flag.id, flag.urgency]),
      )
      expect(urgencies).toEqual(confirmedUrgencies[id])
    },
  )

  it.each(regions.map((region) => [region.id, region] as const))(
    '%s asks its emergency questions first',
    (_id, region) => {
      const ordered = redFlagsByUrgency(region)
      const emergencies = region.redFlags.filter(
        (flag) => flag.urgency === 'emergency',
      ).length
      expect(
        ordered.slice(0, emergencies).every((f) => f.urgency === 'emergency'),
      ).toBe(true)
    },
  )

  it.each(regions.map((region) => [region.id, region] as const))(
    '%s emergency referrals tell the person to call 112 or go to A&E now',
    (_id, region) => {
      for (const flag of region.redFlags.filter(
        (entry) => entry.urgency === 'emergency',
      ))
        expect(flag.referralCopy, flag.id).toMatch(/112|A&E now/)
    },
  )
})

describe('HAZ-04: a plan is given to someone it was not designed for', () => {
  it.each(regions.map((region) => [region.id, region] as const))(
    '%s screens out recent surgery',
    (_id, region) => {
      expect(region.exclusions.map((question) => question.id)).toContain(
        'surgery',
      )
    },
  )
})

describe('HAZ-05 and HAZ-06: the starting load or the progression is too high', () => {
  it.each(regions.map((region) => [region.id, region] as const))(
    '%s starts high irritability at level 1',
    (_id, region) => {
      expect(region.startingLevel.high).toBe(1)
    },
  )

  it.each(regions.map((region) => [region.id, region] as const))(
    '%s uses the confirmed 4/10 flare and 3/10 good-response pain',
    (_id, region) => {
      expect(region.checkInThresholds).toEqual({
        flarePain: 4,
        goodResponsePain: 3,
      })
    },
  )
})

function allEvidence(): { rule: string; evidence: Evidence }[] {
  const fromRegions = regions.flatMap((region) =>
    [...region.redFlags, ...region.exclusions].map((question) => ({
      rule: `${region.id}.${question.id}`,
      evidence: question.evidence,
    })),
  )
  const fromEngine = Object.entries(engineRules).map(([rule, evidence]) => ({
    rule: `engine.${rule}`,
    evidence,
  }))
  return [...fromRegions, ...fromEngine]
}

describe('HAZ-07: a clinical rule has no traceable basis', () => {
  it('every cited source has a citation and an https link', () => {
    for (const { rule, evidence } of allEvidence())
      if (evidence.kind === 'guideline' || evidence.kind === 'paper') {
        expect(evidence.cite.length, rule).toBeGreaterThan(20)
        expect(evidence.url, rule).toMatch(/^https:\/\//)
      }
  })

  it('every uncited rule says why', () => {
    for (const { rule, evidence } of allEvidence())
      if (evidence.kind === 'clinicalJudgment' || evidence.kind === 'scope')
        expect(evidence.note.length, rule).toBeGreaterThan(10)
  })

  it('a red flag is never marked as a scope choice', () => {
    for (const region of regions)
      for (const flag of region.redFlags)
        expect(flag.evidence.kind, `${region.id}.${flag.id}`).not.toBe('scope')
  })
})

describe('HAZ-09: a possible cancer gets a routine appointment', () => {
  it.each(regions.map((region) => [region.id, region] as const))(
    '%s asks for an urgent GP appointment this week',
    (_id, region) => {
      const flag = region.redFlags.find((entry) => entry.id === 'systemic')
      expect(flag?.referralCopy).toMatch(/urgent appointment this week/)
    },
  )
})

describe('HAZ-10: inflammatory arthritis of the hands gets a routine appointment', () => {
  it('the wrist asks for an urgent GP appointment this week', () => {
    const flag = regions
      .find((region) => region.id === 'wrist-hand')
      ?.redFlags.find((entry) => entry.id === 'inflammatory')
    expect(flag?.referralCopy).toMatch(/urgent appointment this week/)
  })
})

describe('HAZ-07: no referral is less urgent than its source', () => {
  it('no rule is marked as less urgent than its source', () => {
    const lessUrgent = allEvidence()
      .filter(
        ({ evidence }) =>
          (evidence.kind === 'guideline' || evidence.kind === 'paper') &&
          evidence.lessUrgentThanSource === true,
      )
      .map(({ rule }) => rule)
    expect(lessUrgent).toEqual([])
  })
})
