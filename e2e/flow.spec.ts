import { expect, test } from '@playwright/test'

import { answerEach, answerToPlan, pickOnMap, startDemo } from './helpers'

test('shoulder: from the entry screen to a plan', async ({ page }) => {
  await startDemo(page)
  await pickOnMap(page, 'Right shoulder')
  await answerToPlan(page)

  // Low irritability starts the shoulder at Level 2.
  await expect(page.getByRole('heading', { name: 'Light load' })).toBeVisible()
  await expect(page.getByText('Band row')).toBeVisible()
})

test('knee: a good check-in moves the plan up a level', async ({ page }) => {
  await startDemo(page)
  await pickOnMap(page, 'Left knee')
  await answerToPlan(page, 5, 3)

  await expect(page.getByRole('heading', { name: 'Light load' })).toBeVisible()
  await expect(page.getByText('Sit to stand')).toBeVisible()

  // The check-in form starts at pain 2, same-or-better morning and all sets
  // done: a good response.
  await page.getByRole('button', { name: 'Weekly check-in' }).click()
  await page.getByRole('button', { name: 'Save check-in' }).click()

  await expect(
    page.getByRole('heading', { name: 'Progressive load' }),
  ).toBeVisible()
  await expect(page.getByText('the knee is responding')).toBeVisible()
})

test('knee: a red flag refers once every red flag is answered', async ({
  page,
}) => {
  await startDemo(page)
  await pickOnMap(page, 'Right knee')

  await answerEach(page, ['Yes', 'No', 'No', 'No', 'No'])

  await expect(
    page.getByRole('heading', {
      name: 'Please do not start the exercises yet',
    }),
  ).toBeVisible()
  await expect(page.getByText('Go to A&E / urgent care today.')).toBeVisible()
})

test('a coming-soon region cannot be selected', async ({ page }) => {
  await startDemo(page)
  await page
    .locator('svg.body-map')
    .getByRole('button', { name: 'Elbow – coming soon' })
    .first()
    .press('Enter')
  await expect(page.getByRole('button', { name: 'Continue' })).toBeHidden()
})

test('back from the first question keeps the region picked', async ({
  page,
}) => {
  await startDemo(page)
  await pickOnMap(page, 'Left knee')
  await expect(
    page.getByRole('heading', { name: 'First, a few safety questions' }),
  ).toBeVisible()

  await page.getByRole('button', { name: '← Back' }).click()

  await expect(page.getByRole('heading', { name: 'Left knee' })).toBeVisible()
  await page.getByRole('button', { name: 'Continue' }).click()
  await expect(page.getByText('Question 1 of 5')).toBeVisible()
})
