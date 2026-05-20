import { expect, test } from '@playwright/test'

import { expectLabHeading, openLabSection } from './fixtures/lab-helpers.ts'

test.describe('Component lab — user profiles', () => {
  test('renders profile showcase and follow control', async ({ page }) => {
    await openLabSection(page, '#user-profiles')
    await expectLabHeading(page, 'User profile layouts')
    await expect(page.getByRole('button', { name: /^Follow$/i }).first()).toBeVisible()
  })
})

test.describe('Component lab — task collaboration dashboard', () => {
  test('renders shell, stats, and collaboration overview', async ({ page }) => {
    await openLabSection(page, '#task-dashboard')
    await expectLabHeading(page, 'Team task dashboard')
    /** Sidebar duplicates app name: mobile drawer first in DOM, desktop block uses `lg:block`. */
    const narrow = await page.evaluate(() => !window.matchMedia('(min-width: 1024px)').matches)
    await expect(page.getByText('Northwind Planner').nth(narrow ? 0 : 1)).toBeVisible()
    await expect(page.getByRole('region', { name: /statistics summary/i })).toBeVisible()
    await expect(page.getByRole('heading', { name: 'Checkout relaunch' })).toBeVisible()
    await expect(page.getByRole('button', { name: 'New task' })).toBeVisible()
  })

  test('quick action appends activity', async ({ page }) => {
    await openLabSection(page, '#task-dashboard')
    await page.getByRole('button', { name: 'New task' }).click()
    await expect(page.getByText('Untitled task').first()).toBeVisible({ timeout: 5000 })
  })
})

test.describe('Component lab — Kanban board', () => {
  test('renders three columns and sample cards', async ({ page }) => {
    await openLabSection(page, '#kanban-board')
    await expectLabHeading(page, 'Kanban board')
    await expect(page.getByRole('region', { name: 'To do' })).toBeVisible()
    await expect(page.getByRole('region', { name: 'In progress' })).toBeVisible()
    await expect(page.getByRole('region', { name: 'Done' })).toBeVisible()
    await expect(page.getByText('Draft API error envelopes')).toBeVisible()
  })
})

test.describe('Component lab — social feed', () => {
  test('composer, post actions, and thread', async ({ page }) => {
    await openLabSection(page, '#social-feed')
    await expectLabHeading(page, 'Social feed')
    const seededPost = page.locator('article').filter({ hasText: 'Shipped the first cut' })
    await seededPost.getByRole('button', { name: 'Like' }).click()
    await expect(seededPost.getByRole('button', { name: 'Unlike' })).toBeVisible()
    await seededPost.getByPlaceholder(/Write a reply/i).fill('E2E reply')
    await seededPost.getByRole('button', { name: 'Reply' }).click()
    await expect(seededPost.getByText('E2E reply')).toBeVisible()

    const composer = page.locator('section').filter({ has: page.getByPlaceholder(/happening/i) })
    await expect(composer.getByRole('button', { name: 'Post', exact: true })).toBeDisabled()
    const unique = `E2E smoke ${Date.now()}`
    await page.getByPlaceholder(/happening/i).fill(unique)
    await expect(composer.getByRole('button', { name: 'Post', exact: true })).toBeEnabled()
    await composer.getByRole('button', { name: 'Post', exact: true }).click()
    await expect(page.getByText(unique).first()).toBeVisible()
  })

  test('infinite scroll sentinel copy appears', async ({ page }) => {
    await openLabSection(page, '#social-feed')
    await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight))
    await expect(page.getByText(/Scroll to load more/i)).toBeVisible()
  })
})

test.describe('Component lab — settings panel', () => {
  test('tablist and switching tabs', async ({ page }) => {
    await openLabSection(page, '#settings-panel')
    await expectLabHeading(page, 'Settings panel')
    await expect(page.getByRole('tablist', { name: /settings categories/i })).toBeVisible()
    await page.getByRole('tab', { name: 'Notifications' }).click()
    await expect(page.getByRole('button', { name: 'Save notifications' })).toBeVisible()
  })
})

test.describe('Component lab — analytics dashboard', () => {
  test('KPI strip and filters region', async ({ page }) => {
    await openLabSection(page, '#analytics-dashboard')
    await expectLabHeading(page, 'Analytics dashboard')
    await expect(page.getByText('Net revenue').first()).toBeVisible()
    await expect(page.getByRole('button', { name: 'Apply filters' })).toBeVisible()
  })
})
