import { expect, type Page } from '@playwright/test'

// Small steps shared by the tests. Each one does what a person would do, so
// the tests read like the flow itself.

export async function startDemo(page: Page) {
  await page.goto('./')
  await page.getByRole('button', { name: 'Start the demo' }).click()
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

// Clicks the pill with exactly this text in every question on the screen.
export async function answerAll(page: Page, answer: 'Yes' | 'No') {
  const pills = page.locator('label.pill', {
    hasText: new RegExp(`^${answer}$`),
  })
  for (const pill of await pills.all()) await pill.click()
}

export async function choose(page: Page, label: string) {
  await page
    .locator('label.pill', { hasText: new RegExp(`^${label}$`) })
    .click()
}

// Red flags and scope all "No", irritability all low: the path to a plan.
export async function answerToPlan(page: Page) {
  await expect(
    page.getByRole('heading', { name: 'First, a few safety questions' }),
  ).toBeVisible()
  await answerAll(page, 'No')
  await page.getByRole('button', { name: 'Check answers' }).click()

  await answerAll(page, 'No')
  await page.getByRole('button', { name: 'Check answers' }).click()

  await choose(page, 'No')
  await choose(page, 'Rarely')
  await choose(page, 'Minutes')
  await page.getByRole('button', { name: 'Show my plan' }).click()
}
