import AxeBuilder from '@axe-core/playwright'
import { expect, test } from '@playwright/test'

import { login, registerUser, resetTaskFixture, TASK_APP_PATH } from './fixtures/task-app-helpers.ts'

test.describe('Accessibility (axe)', () => {
  test('login view has no serious axe violations', async ({ page }) => {
    await resetTaskFixture(page)
    const accessibilityScanResults = await new AxeBuilder({ page })
      .withTags(['wcag2a', 'wcag2aa'])
      .disableRules(['document-title'])
      .analyze()
    const serious = accessibilityScanResults.violations.filter((v) =>
      ['serious', 'critical'].includes(v.impact ?? ''),
    )
    expect(serious, prettyViolations(accessibilityScanResults.violations)).toEqual([])
  })

  test('dashboard after login has no serious axe violations', async ({ page }) => {
    const user = `a11y_${Date.now()}`
    await resetTaskFixture(page)
    await registerUser(page, user)
    await login(page, user)
    await page.locator('#task-title').fill('Check contrast for task rows')
    await page.locator('#add-task').click()

    const accessibilityScanResults = await new AxeBuilder({ page })
      .withTags(['wcag2a', 'wcag2aa'])
      .disableRules(['document-title'])
      /** Fixture single-page titles are minimal; axe still checks structure in body. */
      .analyze()

    const serious = accessibilityScanResults.violations.filter((v) =>
      ['serious', 'critical'].includes(v.impact ?? ''),
    )
    expect(serious, prettyViolations(accessibilityScanResults.violations)).toEqual([])
  })

  test('main landmark and key controls have accessible names', async ({ page }) => {
    await page.goto(TASK_APP_PATH)
    await expect(page.getByRole('heading', { name: 'Sign in' })).toBeVisible()
    await expect(page.getByRole('button', { name: 'Log in' })).toBeEnabled()
    const loginPanel = page.locator('#login-panel')
    await expect(loginPanel.getByLabel('Username')).toBeVisible()
    await expect(loginPanel.getByLabel('Password')).toBeVisible()
  })
})

function prettyViolations(v: { id: string; impact?: string | null; description: string }[]): string {
  return v.map((x) => `[${x.impact}] ${x.id}: ${x.description}`).join('\n')
}
