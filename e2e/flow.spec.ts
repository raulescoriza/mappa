import { expect, test } from '@playwright/test'

import {
  answerEach,
  answerToPlan,
  pickOnMap,
  regionList,
  startDemo,
} from './helpers'

test('shoulder: from the entry screen to a plan', async ({ page }) => {
  await startDemo(page)
  await pickOnMap(page, 'Right shoulder')
  await answerToPlan(page)

  // Low irritability starts the shoulder at Level 2.
  await expect(page.getByRole('heading', { name: 'Light load' })).toBeVisible()
  await expect(page.getByText('Band row')).toBeVisible()
})

test('shoulder: an exercise opens its detail, then the next one', async ({
  page,
}, testInfo) => {
  const phone = testInfo.project.name.startsWith('phone')
  await startDemo(page)
  await pickOnMap(page, 'Right shoulder')
  await answerToPlan(page)

  await page.getByRole('button', { name: /^Band external rotation/ }).click()
  const title = page.getByRole('heading', {
    level: 2,
    name: 'Band external rotation',
  })
  await expect(title).toBeFocused()
  await expect(
    page.getByText('Elbow bent to 90° and kept against your side.'),
  ).toBeVisible()

  // The pain rule comes from the shoulder's check-in thresholds.
  await expect(page.getByText(/^Fine: up to 3\/10/)).toBeVisible()
  await expect(page.getByText('Use a lighter band.')).toBeVisible()

  // Phone: Easier and Harder are two tabs. Desktop: side by side.
  if (phone) {
    await expect(page.getByText('Use a stronger band.')).toHaveCount(0)
    await page.getByRole('tab', { name: 'Easier' }).press('ArrowRight')
    await expect(page.getByRole('tab', { name: 'Harder' })).toBeFocused()
    await expect(page.getByText('Use a lighter band.')).toHaveCount(0)
  } else {
    await expect(page.locator('svg.body-map')).toBeHidden()
  }
  await expect(page.getByText('Use a stronger band.')).toBeVisible()

  // The stop line is always on the page, never behind a tab.
  await expect(page.getByText(/stop and get it checked/)).toBeVisible()

  // Next opens the next exercise. Without its own text yet, its cue is the
  // only step.
  await page.getByRole('button', { name: 'Next: Band row →' }).click()
  await expect(
    page.getByRole('heading', { level: 2, name: 'Band row' }),
  ).toBeFocused()
  await expect(
    page
      .locator('.exercise-pane')
      .getByText(
        'Pull your elbows back and squeeze your shoulder blades together.',
      ),
  ).toBeVisible()

  // Escape closes it and gives the focus back to its card in the list.
  await page.keyboard.press('Escape')
  await expect(page.getByRole('heading', { level: 2 })).toHaveCount(0)
  await expect(page.getByRole('button', { name: /^Band row/ })).toBeFocused()
  if (!phone) await expect(page.locator('svg.body-map')).toBeVisible()

  // The last exercise has no "Next": it goes back to the plan.
  await page.getByRole('button', { name: /^Scaption to 90°/ }).click()
  await page.getByRole('button', { name: 'Back to your plan' }).click()
  await expect(page.getByRole('heading', { level: 2 })).toHaveCount(0)

  // The close button: "← Your plan" on a phone, "Close ×" on desktop.
  await page.getByRole('button', { name: /^Band external rotation/ }).click()
  await page
    .getByRole('button', { name: phone ? '← Your plan' : 'Close ×' })
    .click()
  await expect(page.getByRole('heading', { level: 2 })).toHaveCount(0)
  await expect(page.getByRole('heading', { name: 'Light load' })).toBeVisible()
})

test('knee: from the entry screen to a plan', async ({ page }) => {
  await startDemo(page)
  await pickOnMap(page, 'Left knee')
  await answerToPlan(page, 6, 3)

  await expect(page.getByRole('heading', { name: 'Light load' })).toBeVisible()
  await expect(page.getByText('Sit to stand')).toBeVisible()
})

// The most urgent flag is asked first: for the knee, cauda equina.
test('knee: a yes to a red flag refers straight away', async ({ page }) => {
  await startDemo(page)
  await pickOnMap(page, 'Right knee')

  await answerEach(page, ['Yes'])

  await expect(
    page.getByRole('heading', {
      name: 'Please do not start the exercises yet',
    }),
  ).toBeVisible()
  await expect(
    page.getByText(
      'Go to A&E now, or call the emergency number (112). Do not wait.',
    ),
  ).toBeVisible()
})

test('lower back: picked on the back view, through to a plan', async ({
  page,
}) => {
  await startDemo(page)
  await page
    .getByRole('group', { name: 'Body view' })
    .getByRole('button', { name: 'Back' })
    .click()
  await pickOnMap(page, 'Lower back')
  await answerToPlan(page, 7, 2)

  await expect(page.getByRole('heading', { name: 'Light load' })).toBeVisible()
  await expect(page.getByText('Bird dog')).toBeVisible()
})

test('picking the lower back from the list turns the body round', async ({
  page,
}) => {
  await startDemo(page)
  await page.getByRole('button', { name: 'Pick from a list' }).click()
  await regionList(page).getByRole('button', { name: 'Lower back' }).click()

  await expect(page.getByRole('heading', { name: 'Lower back' })).toBeVisible()
  await expect(
    page
      .getByRole('group', { name: 'Body view' })
      .getByRole('button', { name: 'Back' }),
  ).toHaveAttribute('aria-pressed', 'true')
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
  await expect(page.getByText('Question 1 of 6')).toBeVisible()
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

  const list = regionList(page)
  await expect(list).toBeVisible()
  await list.getByRole('button', { name: 'Left knee' }).click()

  await expect(list).toBeHidden()
  await expect(page.getByRole('heading', { name: 'Left knee' })).toBeVisible()
  await expect(page.getByRole('button', { name: 'Continue' })).toBeVisible()
})

test('"pick another region" switches the picked region', async ({ page }) => {
  await startDemo(page)
  await page
    .locator('svg.body-map')
    .getByRole('button', { name: 'Left knee', exact: true })
    .press('Enter')
  await expect(page.getByRole('heading', { name: 'Left knee' })).toBeVisible()

  await page.getByRole('button', { name: 'pick another region' }).click()
  await regionList(page).getByRole('button', { name: 'Right shoulder' }).click()

  await expect(
    page.getByRole('heading', { name: 'Right shoulder' }),
  ).toBeVisible()
  await expect(page.getByRole('button', { name: 'Continue' })).toBeVisible()
})

test.describe('phone', () => {
  test.use({ viewport: { width: 390, height: 844 } })

  test('a tap outside the region list closes it', async ({ page }) => {
    await startDemo(page)
    await page.getByRole('button', { name: 'Pick from a list' }).click()

    const dialog = page.getByRole('dialog', { name: 'Pick a region' })
    await expect(dialog).toBeVisible()

    // Inside the list: it stays open.
    await dialog.getByRole('heading', { name: 'Pick a region' }).click()
    await expect(dialog).toBeVisible()

    // The dimmed page in the top-left corner: it closes.
    await page.mouse.click(5, 5)
    await expect(dialog).toBeHidden()
  })
})

test.describe('desktop', () => {
  test.use({ viewport: { width: 1280, height: 800 } })

  test('the region list opens in the panel, Back and Escape close it', async ({
    page,
  }) => {
    await startDemo(page)
    await page.getByRole('button', { name: 'Pick from a list' }).click()

    const list = page.getByRole('region', { name: 'Pick a region' })
    await expect(list).toBeVisible()
    await expect(page.getByRole('dialog')).toHaveCount(0)
    await expect(
      list.getByRole('heading', { name: 'Pick a region' }),
    ).toBeFocused()

    await list.getByRole('button', { name: 'Back', exact: true }).click()
    await expect(list).toBeHidden()
    await expect(
      page.getByRole('heading', { name: 'Where does it hurt?' }),
    ).toBeVisible()

    await page.getByRole('button', { name: 'Pick from a list' }).click()
    await expect(list).toBeVisible()
    await page.keyboard.press('Escape')
    await expect(list).toBeHidden()
  })

  test('hovering a list option lights its spot on the body', async ({
    page,
  }) => {
    await startDemo(page)
    await page.getByRole('button', { name: 'Pick from a list' }).click()

    await page
      .getByRole('region', { name: 'Pick a region' })
      .getByRole('button', { name: 'Right shoulder' })
      .hover()

    await expect(page.locator('.map-region.is-preview')).toHaveCount(1)
    // Lit, not picked: the panel still shows the list.
    await expect(page.getByRole('button', { name: 'Continue' })).toHaveCount(0)
  })
})
