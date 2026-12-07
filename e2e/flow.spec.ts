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

test('knee: a yes to a red flag refers straight away', async ({ page }) => {
  await startDemo(page)
  await pickOnMap(page, 'Right knee')

  await answerEach(page, ['Yes'])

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

test('start over asks first, then goes back to the body map', async ({
  page,
}) => {
  await startDemo(page)
  await pickOnMap(page, 'Right shoulder')
  await answerEach(page, ['No'])

  await page.getByRole('button', { name: 'Start over' }).click()
  const dialog = page.getByRole('dialog', { name: 'Start over?' })
  await expect(dialog).toBeVisible()

  await dialog.getByRole('button', { name: 'Keep going' }).click()
  await expect(page.getByText('Question 2 of 5')).toBeVisible()

  await page.getByRole('button', { name: 'Start over' }).click()
  await dialog.getByRole('button', { name: 'Start over' }).click()
  await expect(
    page.getByRole('heading', { name: 'Where does it hurt?' }).first(),
  ).toBeVisible()
})

test('a tap next to the body clears the picked region', async ({ page }) => {
  await startDemo(page)
  await page
    .locator('svg.body-map')
    .getByRole('button', { name: 'Left knee', exact: true })
    .press('Enter')
  await expect(page.getByRole('button', { name: 'Continue' })).toBeVisible()

  await page.locator('.map-stage').click({ position: { x: 4, y: 4 } })

  await expect(page.getByRole('button', { name: 'Continue' })).toBeHidden()
})

test('a region can be picked from the list', async ({ page }) => {
  await startDemo(page)
  await page.getByRole('button', { name: 'Pick from a list' }).click()

  const dialog = page.getByRole('dialog', { name: 'Pick a region' })
  await expect(dialog).toBeVisible()
  await dialog.getByRole('button', { name: 'Left knee' }).click()

  await expect(dialog).toBeHidden()
  await expect(page.getByRole('heading', { name: 'Left knee' })).toBeVisible()
  await expect(page.getByRole('button', { name: 'Continue' })).toBeVisible()
})
