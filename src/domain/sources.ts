// Published sources behind Mappa's clinical rules.
// Pure data: no React, no DOM.
//
// Only sources that were read and checked go here. Each one is cited from the
// rules that use it, in the region files and in `engineRules` below, and
// listed in docs/clinical-safety/sources.md.

import type { CitedEvidence, Source } from './types'

export const sources = {
  finucane2020: {
    cite: 'Finucane LM et al. International Framework for Red Flags for Potential Serious Spinal Pathologies. J Orthop Sports Phys Ther, 2020',
    url: 'https://eprints.lancs.ac.uk/id/eprint/222830',
  },
  bess2015: {
    cite: 'Kulkarni R et al. Subacromial shoulder pain (BESS/BOA patient care pathway). Shoulder & Elbow 7(2):135-143, 2015',
    url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC4935112',
  },
  girftCes2023: {
    cite: 'GIRFT. National Suspected Cauda Equina Syndrome Pathway, February 2023',
    url: 'https://spinal.co.uk/wp-content/uploads/2023/08/National-Suspected-Cauda-Equina-Pathway-February-2023-FINAL-V1-1.pdf',
  },
  ifompt2023: {
    cite: 'Rushton A et al. International IFOMPT Cervical Framework (vascular pathologies of the neck). J Orthop Sports Phys Ther 53(1):7-22, 2023',
    url: 'https://www.pubmed.gov/36099171/',
  },
  canadianCSpine2001: {
    cite: 'Stiell IG et al. The Canadian C-Spine Rule for radiography in alert and stable trauma patients. JAMA, 2001',
    url: 'https://jamanetwork.com/journals/jama/fullarticle/194296',
  },
  ottawaKnee1995: {
    cite: 'Stiell IG et al. Derivation of a decision rule for the use of radiography in acute knee injuries (Ottawa knee rule). Ann Emerg Med, 1995',
    url: 'https://pubmed.ncbi.nlm.nih.gov/7574120/',
  },
  ottawaAnkle2003: {
    cite: 'Bachmann LM et al. Accuracy of Ottawa ankle rules to exclude fractures of the ankle and mid-foot: systematic review. BMJ 326:417, 2003',
    url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC149439/',
  },
  niceNg100: {
    cite: 'NICE NG100. Rheumatoid arthritis in adults: management, recommendation 1.1.1 (referral), 2018',
    url: 'https://www.nice.org.uk/guidance/NG100/chapter/recommendations',
  },
  asasIbp2009: {
    cite: 'Sieper J et al. New criteria for inflammatory back pain in patients with chronic back pain (ASAS). Ann Rheum Dis 68(6):784-788, 2009',
    url: 'https://ard.bmj.com/content/68/6/784.short',
  },
  starShoulder2015: {
    cite: 'McClure PW, Michener LA. Staged Approach for Rehabilitation Classification: Shoulder Disorders (STAR-Shoulder). Phys Ther 95(5):791-800, 2015',
    url: 'https://pubmed.ncbi.nlm.nih.gov/25504491/',
  },
  silbernagel2007: {
    cite: 'Silbernagel KG et al. Continued sports activity, using a pain-monitoring model, during rehabilitation in patients with Achilles tendinopathy. Am J Sports Med, 2007',
    url: 'https://search.pedro.org.au/search-results/record-detail/18389',
  },
  niceNg158: {
    cite: 'NICE NG158. Venous thromboembolic diseases: diagnosis, management and thrombophilia testing, 2020 (updated 2023)',
    url: 'https://www.nice.org.uk/guidance/NG158/chapter/recommendations',
  },
  niceNg240: {
    cite: 'NICE NG240. Meningitis (bacterial) and meningococcal disease: recognition, diagnosis and management, 2024',
    url: 'https://nice.org.uk/guidance/NG240/chapter/recommendations',
  },
  niceNg156: {
    cite: 'NICE NG156. Abdominal aortic aneurysm: diagnosis and management, recommendations 1.1.7 to 1.1.9, 2020',
    url: 'https://www.nice.org.uk/guidance/ng156/resources/abdominal-aortic-aneurysm-diagnosis-and-management-pdf-66141843642565',
  },
  niceNg19: {
    cite: 'NICE NG19. Diabetic foot problems: prevention and management, recommendations 1.4.1 and 1.7.2 to 1.7.3, 2015',
    url: 'https://nice.org.uk/guidance/ng19/resources/diabetic-foot-problems-prevention-andmanagement-1837279828933',
  },
  appelboam2008: {
    cite: 'Appelboam A et al. Elbow extension test to rule out elbow fracture: multicentre, prospective validation. BMJ 337:a2428, 2008',
    url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC2600962',
  },
  bessFrozenShoulder2015: {
    cite: 'Rangan A et al. Frozen shoulder (BESS patient care pathway). Shoulder & Elbow 7(4):299-307, 2015',
    url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC4935124',
  },
} satisfies Record<string, Source>

/** The systemic red flag, the same in every region. */
export const systemicEvidence: CitedEvidence = {
  kind: 'guideline',
  ...sources.finucane2020,
  deviation:
    'The framework is for the spine; Mappa asks the same question in every region. A single "yes" asks for an urgent GP appointment this week, in line with BESS 2015, which asks for urgent referral (2-week cancer pathway) when a tumour is suspected.',
}

/** The cauda equina red flag, asked in the lower back and every lower-limb region. */
export function caudaEquinaEvidence(inLowerLimb: boolean): CitedEvidence {
  return {
    kind: 'guideline',
    ...sources.girftCes2023,
    ...(inLowerLimb && {
      deviation:
        'The pathway is for back pain with leg symptoms. Mappa also asks it in the hip, knee and ankle, because leg symptoms can come from the back.',
    }),
  }
}

/**
 * The rules the engine applies to every region (engine.ts) and the numbers
 * every region shares. Shown in docs/clinical-safety/sources.md.
 */
export const engineRules = {
  irritability: {
    kind: 'paper',
    ...sources.starShoulder2015,
    deviation:
      "Adapted to three self-report questions (pain at rest, night waking, how long pain lasts after activity). STAR-Shoulder describes irritability for the shoulder; Mappa uses it in every region. Majority vote with ties going to the more irritable category is Mappa's own rule.",
  },
  startingLevel: {
    kind: 'clinicalJudgment',
    note: 'High irritability starts at level 1, moderate and low at level 2.',
  },
  flare: {
    kind: 'paper',
    ...sources.silbernagel2007,
    deviation:
      "The pain-monitoring model accepts pain up to 5/10 during exercise. Mappa calls 4/10 a flare, which is stricter. Worse the next morning in two sessions in a row is Mappa's own rule.",
  },
  goodResponse: {
    kind: 'paper',
    ...sources.silbernagel2007,
    deviation:
      "Pain at or below 3/10, a next morning no worse than usual and all sets done. The model gives the pain limits; the combined rule is Mappa's own.",
  },
  reviewAfterSixWeeks: {
    kind: 'clinicalJudgment',
    note: 'No improvement after about 6 weeks: get an in-person assessment (plan note).',
  },
} as const satisfies Record<
  string,
  CitedEvidence | { kind: 'clinicalJudgment'; note: string }
>
