import { expect, type Page } from '@playwright/test'

/**
 * Opens the Vite lab app at a section hash and scrolls the target into view.
 * baseURL from playwright.config should be the dev server origin.
 */
export async function openLabSection(page: Page, hash: string): Promise<void> {
  const h = hash.startsWith('#') ? hash : `#${hash}`
  await page.goto(`/${h}`)
  await page.waitForLoadState('domcontentloaded')
  const section = page.locator(h).first()
  await section.waitFor({ state: 'attached', timeout: 20_000 })
  await section.scrollIntoViewIfNeeded()
}

export async function expectLabHeading(page: Page, name: string | RegExp): Promise<void> {
  await expect(page.getByRole('heading', { name })).toBeVisible({ timeout: 20_000 })
}
