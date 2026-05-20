import { expect, test } from '@playwright/test'

import { login, registerUser, resetTaskFixture } from './fixtures/task-app-helpers.ts'

test.describe('Responsive layout', () => {
  test('mobile viewport: auth and task form stay usable', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 })
    const user = `mob_${Date.now()}`
    await resetTaskFixture(page)
    await registerUser(page, user)
    await login(page, user)

    const addBtn = page.locator('#add-task')
    const title = page.locator('#task-title')
    await expect(title).toBeVisible()
    await expect(addBtn).toBeVisible()

    await title.fill('Mobile layout sanity check')
    await addBtn.click()
    await expect(page.locator('.task-item')).toHaveCount(1)

    /** Stack layout keeps delete control on-screen horizontally scroll if needed */
    const box = await page.locator('.task-delete').first().boundingBox()
    expect(box!.width).toBeGreaterThan(30)
    expect(box!.height).toBeGreaterThan(30)
  })

  test('desktop viewport: dashboard navigation row visible', async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 800 })
    const user = `desk_${Date.now()}`
    await resetTaskFixture(page)
    await registerUser(page, user)
    await login(page, user)
    await expect(page.locator('nav.top')).toBeVisible()
    await expect(page.locator('#logout')).toBeInViewport()
  })
})
