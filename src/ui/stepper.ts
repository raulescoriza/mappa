// Pure helpers for the one-question-per-screen stepper. No React here, so
// they can be unit tested on their own.

/**
 * Where a step opens: at the first question without an answer, or at the
 * last question when every one is answered (the person came back with Back).
 */
export function openingIndex(
  questionIds: readonly string[],
  isAnswered: (id: string) => boolean,
): number {
  const first = questionIds.findIndex((id) => !isAnswered(id))
  return first === -1 ? Math.max(questionIds.length - 1, 0) : first
}

/** True when `index` is the last question of the step. */
export function isLastQuestion(index: number, count: number): boolean {
  return index >= count - 1
}
