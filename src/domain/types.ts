// Domain types for the Mappa clinical flow.
// Pure types only: no React, no DOM, no side effects.

export type RegionId = string

export interface Region {
  id: RegionId
  name: string
  redFlags: RedFlag[]
  exclusions: ExclusionQuestion[]
  irritabilityQuestions: IrritabilityQuestion[]
  /** Title of the irritability screen, in this region's words. */
  irritabilityTitle: string
  levels: Level[]
  startingLevel: Record<Irritability, LevelNumber>
  startingLevelNote: string
  checkInThresholds: CheckInThresholds
  /** Check-in question behind `CheckIn.allSetsCompleted`, in this region's words. */
  allSetsQuestion: string
  planNote: string
  checkInMessages: CheckInMessages
  /**
   * When to stop an exercise and get the region checked, shown under every
   * exercise detail. Clinical content: confirm with a physiotherapist.
   */
  exerciseStopLine: string
}

// --- Red flags -------------------------------------------------------------

export type RedFlagUrgency = 'emergency' | 'urgent' | 'gp' | 'doctor'

/**
 * A yes/no question shown as a short headline (read at a glance) plus the
 * exact criteria as detail lines. The headline must not be broader than the
 * details: together they are the clinical criterion.
 */
export interface ScreeningQuestion {
  /** One short line, at most 60 characters (checked in regions.test.ts). */
  headline: string
  /** The precise criteria, one per line. May be empty. */
  details: string[]
  /** Where the rule comes from. Every screening question has one. */
  evidence: Evidence
}

// --- Evidence ----------------------------------------------------------------

/**
 * Where a clinical rule comes from, so every safety question can be traced to
 * a published source or is openly marked as the physiotherapist's judgment.
 * Only sources that were read and checked are cited; a source still to check
 * is named in the note of a `clinicalJudgment` entry, never cited.
 */
export type Evidence = CitedEvidence | UncitedEvidence

export interface Source {
  /** Short citation: authors or body, title, journal or publisher, year. */
  cite: string
  url: string
}

export interface CitedEvidence extends Source {
  kind: 'guideline' | 'paper'
  /** How Mappa differs from the source, when it does. */
  deviation?: string
  /**
   * Set when Mappa refers with less urgency than the source asks for. These
   * are open hazards in docs/clinical-safety/hazard-log.md, waiting for a
   * clinical decision; a test keeps the list and the log in step.
   */
  lessUrgentThanSource?: true
}

export interface UncitedEvidence {
  /**
   * clinicalJudgment: no checked source yet; the rule rests on the
   * physiotherapist's judgment. scope: a choice about what the demo covers,
   * not a clinical rule.
   */
  kind: 'clinicalJudgment' | 'scope'
  note: string
}

export interface RedFlag extends ScreeningQuestion {
  id: string
  urgency: RedFlagUrgency
  referralCopy: string
}

/** Yes/no answers keyed by red-flag question id. */
export type RedFlagAnswers = Record<string, boolean>

export type RedFlagScreening =
  | { result: 'clear' }
  | { result: 'refer'; flag: RedFlag }
  | { result: 'incomplete' }

// --- Out-of-scope (exclusions) ----------------------------------------------

export interface ExclusionQuestion extends ScreeningQuestion {
  id: string
  outcomeCopy: string
}

/** Yes/no answers keyed by exclusion question id. */
export type ExclusionAnswers = Record<string, boolean>

export type ScopeCheck =
  { result: 'inScope' } | { result: 'outOfScope'; reason: ExclusionQuestion }

// --- Irritability ------------------------------------------------------------

export type Irritability = 'high' | 'moderate' | 'low'

export interface IrritabilityOption {
  label: string
  level: Irritability
}

export interface IrritabilityQuestion {
  id: string
  question: string
  options: IrritabilityOption[]
}

/** A multiple-choice answer: the question id and the chosen option label. */
export interface IrritabilityAnswer {
  questionId: string
  label: string
}

// --- Levels and exercises ------------------------------------------------------

export type LevelNumber = 1 | 2 | 3

export type Load = 'normal' | 'reduced'

export interface Exercise {
  id: string
  name: string
  /** Dosage at normal load, e.g. "3 × 12–15". */
  dosage: string
  cue: string
  /**
   * The text of the exercise's detail page. Optional while it waits for
   * clinical review: without it, the page shows the cue as the only step.
   */
  detail?: ExerciseDetail
  /** The demonstration video. Optional: without it, a placeholder shows. */
  media?: ExerciseMediaFiles
}

/**
 * One 16:9 video per exercise. The poster (its first frame, as an image) is
 * the thumbnail in the list and the still before it plays in the detail.
 */
export interface ExerciseMediaFiles {
  poster: string
  video?: string
}

/**
 * Clinical content: every text is confirmed by a physiotherapist before it
 * ships.
 */
export interface ExerciseDetail {
  /** How to do it, in order. One short line each. */
  steps: string[]
  /** Changes that make it easier when it hurts, gentlest first. */
  easier: string[]
  /** Changes that make it harder when it feels easy. */
  harder: string[]
  /** Why this exercise, in one or two sentences. */
  why: string
}

export interface Level {
  number: LevelNumber
  name: string
  frequency: string
  /** How the whole level is reduced when the load is dropped. */
  reducedLoad: string
  exercises: Exercise[]
}

/** Where the patient is in the plan: a level and the load currently being used. */
export interface LevelState {
  level: LevelNumber
  load: Load
}

// --- Weekly check-in ------------------------------------------------------------

export interface CheckIn {
  /** Pain during exercise, 0–10. */
  painDuring: number
  /** Next morning compared with the usual: better or same, or worse. */
  nextMorning: 'betterOrSame' | 'worse'
  /** Completed all sets with good form (wording: `Region.allSetsQuestion`). */
  allSetsCompleted: boolean
  /** Worse the next morning in two sessions in a row. */
  worseNextMorningTwice: boolean
}

export interface CheckInThresholds {
  /** Pain during exercise at or above this is a flare. */
  flarePain: number
  /** Pain during exercise at or below this (with a well morning and all sets) is a good response. */
  goodResponsePain: number
}

export type CheckInDecision =
  'up' | 'stay' | 'reduceLoad' | 'restoreLoad' | 'down'

/** One line of feedback per decision, shown on the plan screen after a check-in. */
export interface CheckInMessages {
  up: string
  stay: string
  reduceLoad: string
  restoreLoad: string
  down: string
}

export type CheckInResult = { decision: CheckInDecision; next: LevelState }
