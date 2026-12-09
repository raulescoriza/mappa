import AxeBuilder from '@axe-core/playwright'
import { expect, test, type Page } from '@playwright/test'

import { answerToPlan, pickOnMap, startDemo } from './helpers'

// With reduced motion the panel text appears without its fade-in, so the
// scan measures the real colours, not a half-transparent frame.
test.use({ reducedMotion: 'reduce' })

// Automated accessibility scan (WCAG 2 A and AA rules) on the main screens.
// It catches problems like missing labels or low contrast; it does not
// replace trying the app with a keyboard and a screen reader.
async function expectNoViolations(page: Page) {
  const results = await new AxeBuilder({ page })
    .withTags(['wcag2a', 'wcag2aa'])
    .analyze()
  expect(results.violations).toEqual([])
}

test('entry screen', async ({ page }) => {
  await page.goto('./')
  await expectNoViolations(page)
})

test('body map', async ({ page }) => {
  await startDemo(page)
  await expectNoViolations(page)
})

test('plan', async ({ page }) => {
  await startDemo(page)
  await pickOnMap(page, 'Right shoulder')
  await answerToPlan(page)
  await expect(page.getByRole('heading', { name: 'Light load' })).toBeVisible()
  await expectNoViolations(page)
})

test('plan with an exercise open', async ({ page }) => {
  await startDemo(page)
  await pickOnMap(page, 'Right shoulder')
  await answerToPlan(page)
  await page.getByRole('button', { name: /^Band external rotation/ }).click()
  await expect(
    page.getByRole('heading', { level: 2, name: 'Band external rotation' }),
  ).toBeVisible()
  await expectNoViolations(page)
})
