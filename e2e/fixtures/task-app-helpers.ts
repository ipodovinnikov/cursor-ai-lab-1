import type { Page } from '@playwright/test'

/**
 * Path to the Playwright task fixture (served from `public/task-e2e/`).
 * Use `index.html` explicitly: Vite's SPA fallback serves the React shell for `/task-e2e/`
 * instead of the static HTML fixture.
 */
export const TASK_APP_PATH = '/task-e2e/index.html'

export const TEST_PASSWORD = 'TestPass1!' // meets HTML fixture min length 8

declare global {
  interface Window {
    __TASK_E2E_RESET__?: () => void
  }
}

export async function resetTaskFixture(page: Page): Promise<void> {
  await page.goto(TASK_APP_PATH)
  await page.getByRole('heading', { name: 'Sign in' }).waitFor({ state: 'visible' })
  await page.evaluate(() => {
    window.__TASK_E2E_RESET__?.()
  })
  await page.getByRole('heading', { name: 'Sign in' }).waitFor({ state: 'visible' })
}

export async function openRegisterPanel(page: Page): Promise<void> {
  await page.getByRole('button', { name: 'Create account' }).click()
  await page.waitForSelector('#register-panel:not(.hidden)')
}

export async function registerUser(page: Page, username: string, password: string = TEST_PASSWORD): Promise<void> {
  await openRegisterPanel(page)
  await page.locator('#username-reg').fill(username)
  await page.locator('#password-reg').fill(password)
  await page.locator('#password-confirm-reg').fill(password)
  await page.locator('#btn-register').click()
}

export async function login(page: Page, username: string, password: string = TEST_PASSWORD): Promise<void> {
  await page.locator('#username-login').fill(username)
  await page.locator('#password-login').fill(password)
  await page.locator('#btn-login').click()
  await page.waitForSelector('#dashboard-view:not(.hidden)')
}

export async function logout(page: Page): Promise<void> {
  await page.locator('#logout').click()
  await page.waitForSelector('#login-panel:not(.hidden)')
}
