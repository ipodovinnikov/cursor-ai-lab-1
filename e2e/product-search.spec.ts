import { expect, test, type Page } from '@playwright/test'

import { expectLabHeading, openLabSection } from './fixtures/lab-helpers.ts'

const PRODUCT_SECTION = '#product-cards'

async function openProductCatalog(page: Page): Promise<void> {
  await openLabSection(page, PRODUCT_SECTION)
  await expectLabHeading(page, 'Product cards grid')
  await expect(page.getByTestId('product-search-form')).toBeVisible()
}

test.describe('Product catalog search', () => {
  test.beforeEach(async ({ page }) => {
    await openProductCatalog(page)
  })

  test('search input narrows results by title or description', async ({ page }) => {
    await page.getByTestId('product-search-input').fill('earbuds')
    await expect(page.getByTestId('product-results-count')).toContainText('of 1 products')
    await expect(page.getByRole('heading', { name: 'Lumen wireless earbuds' })).toBeVisible()
    await expect(page.getByTestId('product-card-buds')).toBeVisible()

    await page.getByTestId('product-search-input').fill('dishwasher')
    await expect(page.getByTestId('product-results-count')).toContainText('of 1 products')
    await expect(page.getByRole('heading', { name: /Arctic mugs/i })).toBeVisible()
  })

  test('category filter limits results', async ({ page }) => {
    await page.getByTestId('product-category-filter').selectOption('electronics')
    await expect(page.getByTestId('product-results-count')).toContainText('of 2 products')
    await expect(page.getByTestId('product-card-buds')).toBeVisible()
    await expect(page.getByTestId('product-card-speaker')).toBeVisible()
    await expect(page.getByTestId('product-card-kettle')).toHaveCount(0)
  })

  test('price range filters products', async ({ page }) => {
    await page.getByTestId('product-min-price').fill('100')
    await page.getByTestId('product-max-price').fill('200')
    await expect(page.getByTestId('product-results-count')).toContainText('of 3 products')
    await expect(page.getByRole('heading', { name: 'Lumen wireless earbuds' })).toBeVisible()
    await expect(page.getByRole('heading', { name: /Nord fleece throw/i })).toBeVisible()
    await expect(page.getByRole('heading', { name: /Summit roll-top daypack/i })).toBeVisible()
  })

  test('sort options reorder visible page', async ({ page }) => {
    await page.getByTestId('product-sort').selectOption('price-asc')
    const results = page.getByTestId('product-search-results')
    await expect(results.getByRole('heading').first()).toHaveText('Field planner · 12 month')

    await page.getByTestId('product-sort').selectOption('price-desc')
    await expect(results.getByRole('heading').first()).toHaveText('Lumen wireless earbuds')

    await page.getByTestId('product-sort').selectOption('title-asc')
    await expect(results.getByRole('heading').first()).toHaveText('Arctic mugs · pair')
  })

  test('pagination moves between pages of results', async ({ page }) => {
    await expect(page.getByTestId('product-results-count')).toContainText('of 9 products')
    await expect(page.getByTestId('product-page-indicator')).toHaveText('Page 1 of 3')
    await expect(page.getByTestId('product-search-results').getByRole('listitem')).toHaveCount(3)

    await page.getByRole('button', { name: 'Next' }).click()
    await expect(page.getByTestId('product-page-indicator')).toHaveText('Page 2 of 3')
    await expect(page.getByTestId('product-card-throw')).toBeVisible()

    await page.getByRole('button', { name: 'Previous' }).click()
    await expect(page.getByTestId('product-page-indicator')).toHaveText('Page 1 of 3')
  })

  test('empty results state when no products match', async ({ page }) => {
    await page.getByTestId('product-search-input').fill('zzzz-no-matches-zzzz')
    await expect(page.getByTestId('product-empty-state')).toBeVisible()
    await expect(page.getByTestId('product-empty-state')).toContainText(/No products match your filters/i)
    await expect(page.getByTestId('product-search-results')).toHaveCount(0)
  })

  test('error state and retry restore the catalog', async ({ page }) => {
    await page.goto(`/?simulateProductSearchError=1${PRODUCT_SECTION}`)
    await expect(page.getByRole('heading', { name: 'Product cards grid' })).toBeVisible()
    await expect(page.getByTestId('product-search-error')).toBeVisible()
    await expect(page.getByTestId('product-search-error')).toContainText(/could not load the product catalog/i)
    await expect(page.getByTestId('product-search-form')).toHaveCount(0)

    await page.getByTestId('product-search-retry').click()
    await expect(page.getByTestId('product-search-error')).toHaveCount(0)
    await expect(page.getByTestId('product-search-form')).toBeVisible()
    await expect(page.getByTestId('product-results-count')).toContainText('of 9 products')
  })
})
