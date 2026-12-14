import { expect, test } from '@playwright/test'

import {
  answerEach,
  answerToPlan,
  pickOnMap,
  regionList,
  startDemo,
} from './helpers'

test('the (i) button opens "About Mappa", and × closes it', async ({
  page,
}) => {
  await page.goto('./')
  await page.getByRole('button', { name: 'About Mappa' }).click()
  const about = page.getByRole('dialog', { name: 'About Mappa' })
  await expect(about).toBeVisible()
  await expect(about.getByText(/^Available now:/)).toBeVisible()
  await about.getByRole('button', { name: 'Close' }).click()
  await expect(about).toBeHidden()
})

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
    // Desktop: the body stays behind the two cards, blurred.
    await expect(page.locator('.map-column')).toHaveCSS('filter', 'blur(6px)')
    // Desktop: where you are, in the bar with Next at the bottom right.
    await expect(page.getByText('1 of 3', { exact: true })).toBeVisible()
  }
  await expect(page.getByText('Use a stronger band.')).toBeVisible()

  // The stop line is always on the page, never behind a tab.
  await expect(page.getByText(/stop and get it checked/)).toBeVisible()

  // Next opens the next exercise, with its own steps.
  await page.getByRole('button', { name: 'Next: Band row' }).click()
  await expect(
    page.getByRole('heading', { level: 2, name: 'Band row' }),
  ).toBeFocused()
  await expect(
    page
      .locator('.exercise-pane')
      .getByText('Pull in 2 s, back in 3 s, without shrugging.'),
  ).toBeVisible()

  // Escape closes it and gives the focus back to its card in the list.
  await page.keyboard.press('Escape')
  await expect(page.getByRole('heading', { level: 2 })).toHaveCount(0)
  await expect(page.getByRole('button', { name: /^Band row/ })).toBeFocused()
  if (!phone) await expect(page.locator('svg.body-map')).toBeVisible()

  // The last exercise has no "Next".
  await page.getByRole('button', { name: /^Scaption to 90°/ }).click()
  // Wait until the detail is really open: the opening animation applies the
  // change a frame later, and an Escape pressed before that is lost.
  await expect(
    page.getByRole('heading', { level: 2, name: /^Scaption to 90°/ }),
  ).toBeFocused()
  await expect(page.getByRole('button', { name: /^Next/ })).toHaveCount(0)
  await page.keyboard.press('Escape')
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
}, testInfo) => {
  const phone = testInfo.project.name.startsWith('phone')
  await startDemo(page)
  await page.getByRole('button', { name: 'Pick from a list' }).click()
  await regionList(page).getByRole('button', { name: 'Lower back' }).click()

  // The page behind the phone sheet is inert, so the switch is found by its
  // class rather than by its role.
  await expect(
    page.locator('.map-toggle button', { hasText: 'Back' }),
  ).toHaveAttribute('aria-pressed', 'true')

  if (phone) {
    await page.getByRole('button', { name: 'Continue with lower back' }).click()
    await expect(
      page.getByRole('heading', { name: 'First, a few safety questions' }),
    ).toBeVisible()
  } else {
    await expect(
      page.getByRole('heading', { name: 'Lower back' }),
    ).toBeVisible()
  }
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
  await expect(page.getByText('Safety check · 1 of 6')).toBeVisible()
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
  await expect(page.getByText('Safety check · 2 of 5')).toBeVisible()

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

test('turning the body round keeps the picked region', async ({ page }) => {
  await startDemo(page)
  await page
    .locator('svg.body-map')
    .getByRole('button', { name: 'Left knee', exact: true })
    .press('Enter')

  const views = page.getByRole('group', { name: 'Body view' })
  await views.getByRole('button', { name: 'Back' }).click()
  await expect(page.getByRole('button', { name: 'Continue' })).toBeVisible()
  await views.getByRole('button', { name: 'Front' }).click()
  await expect(
    page
      .locator('svg.body-map')
      .getByRole('button', { name: 'Left knee', exact: true }),
  ).toHaveAttribute('aria-pressed', 'true')
})

test('a region can be picked from the list', async ({ page }, testInfo) => {
  const phone = testInfo.project.name.startsWith('phone')
  await startDemo(page)
  await page.getByRole('button', { name: 'Pick from a list' }).click()

  const list = regionList(page)
  await expect(list).toBeVisible()
  await list.getByRole('button', { name: 'Left knee' }).click()

  if (phone) {
    // Phone: the tap only marks the side; the sheet stays open until
    // "Continue with ...", which starts the questions.
    await expect(list).toBeVisible()
    await list.getByRole('button', { name: 'Continue with left knee' }).click()
    await expect(list).toBeHidden()
    await expect(page.getByText('Safety check · 1 of 6')).toBeVisible()
  } else {
    await expect(list).toBeHidden()
    await expect(page.getByRole('heading', { name: 'Left knee' })).toBeVisible()
    await expect(page.getByRole('button', { name: 'Continue' })).toBeVisible()
  }
})

test('"pick another region" switches the picked region', async ({
  page,
}, testInfo) => {
  const phone = testInfo.project.name.startsWith('phone')
  await startDemo(page)
  await page
    .locator('svg.body-map')
    .getByRole('button', { name: 'Left knee', exact: true })
    .press('Enter')
  await expect(page.getByRole('heading', { name: 'Left knee' })).toBeVisible()

  await page.getByRole('button', { name: 'pick another region' }).click()
  await regionList(page).getByRole('button', { name: 'Right shoulder' }).click()

  if (phone) {
    await page
      .getByRole('button', { name: 'Continue with right shoulder' })
      .click()
    await expect(page.getByText('Safety check · 1 of 5')).toBeVisible()
  } else {
    await expect(
      page.getByRole('heading', { name: 'Right shoulder' }),
    ).toBeVisible()
    await expect(page.getByRole('button', { name: 'Continue' })).toBeVisible()
  }
})

test.describe('phone', () => {
  test.use({ viewport: { width: 390, height: 844 } })

  test('a tap outside the region list closes it', async ({ page }) => {
    await startDemo(page)
    await page.getByRole('button', { name: 'Pick from a list' }).click()

    const dialog = page.getByRole('dialog', { name: 'Pick a region' })
    await expect(dialog).toBeVisible()
    // The title has the focus, not "Close" (which iOS would draw a box on).
    await expect(
      dialog.getByRole('heading', { name: 'Pick a region' }),
    ).toBeFocused()

    // Inside the list: it stays open.
    await dialog.getByRole('heading', { name: 'Pick a region' }).click()
    await expect(dialog).toBeVisible()

    // The dimmed page in the top-left corner: it closes.
    await page.mouse.click(5, 5)
    await expect(dialog).toBeHidden()
  })

  test('the region sheet closes with its × and by dragging it down', async ({
    page,
  }) => {
    await startDemo(page)
    const dialog = page.getByRole('dialog', { name: 'Pick a region' })

    await page.getByRole('button', { name: 'Pick from a list' }).click()
    await dialog.getByRole('button', { name: 'Close' }).click()
    await expect(dialog).toBeHidden()

    // A short drag springs back; a long one closes it.
    await page.getByRole('button', { name: 'Pick from a list' }).click()
    // While the sheet slides in (a view transition), the page takes no
    // pointer events, so a drag started then would never reach the sheet.
    await expect(page.locator('html[data-transition]')).toHaveCount(0)
    const grab = dialog.locator('.list-dialog-grabber')
    const box = await grab.boundingBox()
    if (box === null) throw new Error('No grabber')
    const x = box.x + box.width / 2
    const y = box.y + box.height / 2
    await page.mouse.move(x, y)
    await page.mouse.down()
    await page.mouse.move(x, y + 30, { steps: 3 })
    await page.mouse.up()
    await expect(dialog).toBeVisible()

    await page.mouse.move(x, y)
    await page.mouse.down()
    await page.mouse.move(x, y + 200, { steps: 5 })
    await page.mouse.up()
    await expect(dialog).toBeHidden()
  })
})

test.describe('phone, region already picked', () => {
  test.use({ viewport: { width: 390, height: 844 } })

  test('the sheet lights one spot at a time and zooms to it', async ({
    page,
  }) => {
    await startDemo(page)
    await page
      .locator('svg.body-map')
      .getByRole('button', { name: 'Left knee', exact: true })
      .press('Enter')
    await page.getByRole('button', { name: 'pick another region' }).click()

    // The body is behind the sheet, so it is checked by its classes.
    const map = page.locator('svg.body-map')
    const lit = map.locator('.map-region.is-selected, .map-region.is-preview')
    await expect(lit).toHaveCount(1)
    await expect(lit.locator('.region-hit')).toHaveAttribute(
      'aria-label',
      'Left knee',
    )
    await expect(map).toHaveClass(/is-zoomed/)

    await regionList(page)
      .getByRole('button', { name: 'Right shoulder' })
      .click()
    await expect(lit).toHaveCount(1)
    await expect(lit.locator('.region-hit')).toHaveAttribute(
      'aria-label',
      'Right shoulder',
    )
  })
})

// iPhone 13 with Safari's bars showing: about 390 x 664 of page.
test.describe('short phone', () => {
  test.use({ viewport: { width: 390, height: 664 } })

  test('the start button is on screen without scrolling', async ({ page }) => {
    await page.goto('./')
    await expect(
      page.getByRole('button', { name: 'I understand, start' }),
    ).toBeInViewport({ ratio: 1 })
  })

  test('every answer is on screen without scrolling', async ({ page }) => {
    await startDemo(page)
    await pickOnMap(page, 'Right shoulder')
    const answers = [
      ...Array(5).fill('No'),
      ...Array(2).fill('No'),
      'No',
      'Rarely',
      'Minutes',
    ]
    for (const answer of answers) {
      const button = page.getByRole('button', { name: answer, exact: true })
      await expect(button).toBeInViewport({ ratio: 1 })
      await answerEach(page, [answer])
    }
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

  test('a click on a region of the body asks to start over with it', async ({
    page,
  }) => {
    await startDemo(page)
    await pickOnMap(page, 'Right shoulder')
    await answerEach(page, ['No'])

    await page.locator('[data-spot="Right shoulder"]').click()
    const dialog = page.getByRole('dialog', { name: 'Start over?' })
    await dialog.getByRole('button', { name: 'Keep going' }).click()
    await expect(page.getByText('Safety check · 2 of 5')).toBeVisible()

    await page.locator('[data-spot="Right shoulder"]').click()
    await dialog.getByRole('button', { name: 'Start over' }).click()
    // Back on the map with that region picked, waiting for Continue.
    await expect(
      page
        .locator('svg.body-map')
        .getByRole('button', { name: 'Right shoulder', exact: true }),
    ).toHaveAttribute('aria-pressed', 'true')
    await expect(page.getByRole('button', { name: 'Continue' })).toBeVisible()
  })

  test('a click next to the body asks to start over with nothing picked', async ({
    page,
  }) => {
    await startDemo(page)
    await pickOnMap(page, 'Right shoulder')
    await answerEach(page, ['No'])

    await page.locator('.map-stage').click({ position: { x: 4, y: 4 } })
    await page
      .getByRole('dialog', { name: 'Start over?' })
      .getByRole('button', { name: 'Start over' })
      .click()
    await expect(
      page.getByRole('heading', { name: 'Where does it hurt?' }),
    ).toBeVisible()
    await expect(page.getByRole('button', { name: 'Continue' })).toHaveCount(0)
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
