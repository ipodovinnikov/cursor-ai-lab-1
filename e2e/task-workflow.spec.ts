import { expect, test } from '@playwright/test'

import {
  login,
  logout,
  registerUser,
  resetTaskFixture,
  TEST_PASSWORD,
} from './fixtures/task-app-helpers.ts'

test.describe('Task management — full user journey', () => {
  test('register, login, create task, complete, delete, logout', async ({ page }) => {
    const user = `e2e_user_${Date.now()}`

    await resetTaskFixture(page)
    await expect(page).toHaveURL(/\/task-e2e\/index\.html(\?.*)?$/)
    await expect(page.getByRole('heading', { name: 'Sign in' })).toBeVisible()

    await registerUser(page, user)
    await expect(page.locator('#app-message')).toContainText(/account created/i)

    await login(page, user)
    await expect(page.getByRole('heading', { name: 'Tasks', exact: true })).toBeVisible()
    await expect(page.locator('#current-user')).toHaveText(user)

    await page.locator('#task-title').fill('Ship analytics dashboard E2E pack')
    await page.locator('#add-task').click()
    await expect(page.locator('#task-list .task-item')).toHaveCount(1)
    await expect(page.locator('.task-title').first()).toContainText('Ship analytics dashboard E2E pack')

    await page.locator('.task-complete-input').first().check()
    await expect(page.locator('.task-item.completed')).toHaveCount(1)

    await page.getByRole('button', { name: /delete task:/i }).click()
    await expect(page.locator('#task-list .task-item')).toHaveCount(0)
    await expect(page.locator('#empty-tasks')).toBeVisible()

    await logout(page)
    await expect(page.getByRole('heading', { name: 'Sign in' })).toBeVisible()
    await expect(page.locator('#dashboard-view')).toHaveClass(/hidden/)
  })

  test('existing user can log in after registration in same session', async ({ page }) => {
    const user = `returning_${Date.now()}`
    await resetTaskFixture(page)
    await registerUser(page, user)
    await login(page, user)
    await page.locator('#task-title').fill('Persistent task')
    await page.locator('#add-task').click()
    await logout(page)
    await login(page, user)
    await expect(page.locator('.task-title').first()).toContainText('Persistent task')
  })
})

test.describe('Authentication edge cases', () => {
  test('rejects login with wrong password', async ({ page }) => {
    const user = `badlogin_${Date.now()}`
    await resetTaskFixture(page)
    await registerUser(page, user)
    await page.locator('#username-login').fill(user)
    await page.locator('#password-login').fill('WrongPass99')
    await page.locator('#btn-login').click()
    await expect(page.getByRole('alert')).toContainText(/invalid username or password/i)
    await expect(page.locator('#dashboard-view')).toHaveClass(/hidden/)
  })

  test('rejects registration when passwords do not match', async ({ page }) => {
    await resetTaskFixture(page)
    await page.getByRole('button', { name: 'Create account' }).click()
    await page.locator('#username-reg').fill(`mismatch_${Date.now()}`)
    await page.locator('#password-reg').fill(TEST_PASSWORD)
    await page.locator('#password-confirm-reg').fill('OtherPass2!')
    await page.locator('#btn-register').click()
    await expect(page.getByRole('alert')).toContainText(/passwords do not match/i)
  })

  test('rejects duplicate username on registration', async ({ page }) => {
    const user = `dup_${Date.now()}`
    await resetTaskFixture(page)
    await registerUser(page, user)
    await page.getByRole('button', { name: 'Create account' }).click()
    await page.locator('#username-reg').fill(user)
    await page.locator('#password-reg').fill(TEST_PASSWORD)
    await page.locator('#password-confirm-reg').fill(TEST_PASSWORD)
    await page.locator('#btn-register').click()
    await expect(page.getByRole('alert')).toContainText(/already registered/i)
  })

  test('rejects registration with empty credentials', async ({ page }) => {
    await resetTaskFixture(page)
    await page.getByRole('button', { name: 'Create account' }).click()
    await page.locator('#btn-register').click()
    await expect(page.getByRole('alert')).toContainText(/username and password are required/i)
  })

  test('rejects registration when password is too short', async ({ page }) => {
    await resetTaskFixture(page)
    await page.getByRole('button', { name: 'Create account' }).click()
    await page.locator('#username-reg').fill(`shortpw_${Date.now()}`)
    await page.locator('#password-reg').fill('short')
    await page.locator('#password-confirm-reg').fill('short')
    await page.locator('#btn-register').click()
    await expect(page.getByRole('alert')).toContainText(/at least eight characters/i)
  })

  test('rejects login when fields are blank', async ({ page }) => {
    await resetTaskFixture(page)
    await page.locator('#btn-login').click()
    await expect(page.getByRole('alert')).toContainText(/enter username and password/i)
    await expect(page.locator('#dashboard-view')).toHaveClass(/hidden/)
  })
})

test.describe('Task validation', () => {
  test('blocks empty task title', async ({ page }) => {
    const user = `tasks_${Date.now()}`
    await resetTaskFixture(page)
    await registerUser(page, user)
    await login(page, user)
    await page.locator('#task-title').fill('')
    await page.locator('#add-task').click()
    await expect(page.getByRole('alert')).toContainText(/cannot be empty/i)
  })
})
