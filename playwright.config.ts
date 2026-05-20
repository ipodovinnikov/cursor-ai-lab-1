import { defineConfig, devices } from '@playwright/test'
import os from 'node:os'

/**
 * E2E tests target the standalone fixture at /task-e2e/index.html (public/task-e2e/index.html).
 * The explicit .html path avoids Vite’s SPA fallback, which would otherwise serve the React shell.
 * Start the Vite dev server automatically unless CI/reuse is set.
 */

/**
 * Playwright does not ship up-to-date WebKit for older macOS (e.g. macOS 14 / Darwin 23), which
 * triggers “frozen webkit” warnings. On those systems the WebKit project is omitted unless you set
 * PLAYWRIGHT_FORCE_WEBKIT=1. Set PLAYWRIGHT_SKIP_WEBKIT=1 to omit WebKit on any host.
 */
function includeWebKitProject(): boolean {
  if (process.env.PLAYWRIGHT_SKIP_WEBKIT === '1') return false
  if (process.env.PLAYWRIGHT_FORCE_WEBKIT === '1') return true
  if (process.platform !== 'darwin') return true
  const darwinMajor = Number.parseInt(os.release().split('.')[0] ?? '0', 10)
  return darwinMajor >= 24
}

const webKitProject = { name: 'webkit', use: { ...devices['Desktop Safari'] } }

/**
 * Default to Chromium only so `npm run test:e2e` passes with a minimal `npx playwright install chromium`.
 * Set PLAYWRIGHT_FULL_MATRIX=1 to run Firefox, optional WebKit, and mobile Chrome as well.
 */
const fullMatrix = process.env.PLAYWRIGHT_FULL_MATRIX === '1'

export default defineConfig({
  testDir: './e2e',
  fullyParallel: true,
  forbidOnly: Boolean(process.env.CI),
  retries: process.env.CI ? 2 : 0,
  workers: process.env.CI ? 2 : undefined,
  reporter: [['list'], ['html', { open: 'never' }]],
  timeout: 60_000,
  expect: { timeout: 12_000 },
  use: {
    baseURL: 'http://127.0.0.1:5173',
    trace: 'on-first-retry',
    screenshot: 'only-on-failure',
    video: 'on-first-retry',
    locale: 'en-US',
    colorScheme: 'light',
  },
  webServer: {
    command: 'npm run dev -- --host 127.0.0.1 --port 5173',
    url: 'http://127.0.0.1:5173',
    reuseExistingServer: !process.env.CI,
    timeout: 120_000,
  },
  projects: fullMatrix
    ? [
        { name: 'chromium', use: { ...devices['Desktop Chrome'] } },
        { name: 'firefox', use: { ...devices['Desktop Firefox'] } },
        ...(includeWebKitProject() ? [webKitProject] : []),
        { name: 'mobile-chrome', use: { ...devices['Pixel 7'] } },
      ]
    : [{ name: 'chromium', use: { ...devices['Desktop Chrome'] } }],
})
