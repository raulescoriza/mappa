import { expect, type Page } from '@playwright/test'

// Small steps shared by the tests. Each one does what a person would do, so
// the tests read like the flow itself.

export async function startDemo(page: Page) {
  await page.goto('./')
  await page.getByRole('button', { name: 'I understand, start' }).click()
  await expect(
    page.getByRole('heading', { name: 'Where does it hurt?' }).first(),
  ).toBeVisible()
}

// Selects a region on the body map with the keyboard (focus + Enter), the
// same path a keyboard user takes, then confirms it in the panel.
export async function pickOnMap(page: Page, label: string) {
  await page
    .locator('svg.body-map')
    .getByRole('button', { name: label, exact: true })
    .press('Enter')
  await page.getByRole('button', { name: 'Continue' }).click()
}

// Answers the questions of one step, one screen at a time, in this order.
// After each click it waits until the "Safety check · n of N" line has
// changed,
// because the next question appears after a short delay.
export async function answerEach(page: Page, answers: string[]) {
  for (const answer of answers) {
    const counter = page.getByText(/ · \d+ of \d+$/)
    const before = (await counter.textContent()) ?? ''
    await page.getByRole('button', { name: answer, exact: true }).click()
    await expect(page.getByText(before, { exact: true })).toHaveCount(0)
  }
}

// Red flags and scope all "No", irritability all low: the path to a plan.
// `redFlags` and `scope` are how many questions each step has.
export async function answerToPlan(page: Page, redFlags = 5, scope = 2) {
  await expect(
    page.getByRole('heading', { name: 'First, a few safety questions' }),
  ).toBeVisible()
  await answerEach(page, Array(redFlags).fill('No'))
  await answerEach(page, Array(scope).fill('No'))
  await answerEach(page, ['No', 'Rarely', 'Minutes'])
}

// The region list: a sheet (dialog) on a phone, a part of the panel from
// 768 px. Both are named by their "Pick a region" heading.
export function regionList(page: Page) {
  return page
    .getByRole('dialog', { name: 'Pick a region' })
    .or(page.getByRole('region', { name: 'Pick a region' }))
}
