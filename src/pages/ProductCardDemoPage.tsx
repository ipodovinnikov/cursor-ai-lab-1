import { type FormEvent, useCallback, useEffect, useId, useMemo, useState } from 'react'

import reactLogo from '../assets/react.svg'
import viteLogo from '../assets/vite.svg'
import { ProductCard } from '../components/ProductCard.tsx'

type ProductCategory = 'accessories' | 'kitchen' | 'electronics' | 'home' | 'stationery'

type SampleProduct = {
  id: string
  category: ProductCategory
  imageUrl: string
  imageAlt: string
  title: string
  description: string
  price: number
  currency?: string
  rating: number
  reviewCount?: number
  addDisabled?: boolean
}

const PAGE_SIZE = 3

const SAMPLE_PRODUCTS: SampleProduct[] = [
  {
    id: 'canvas-tote',
    category: 'accessories',
    imageUrl: viteLogo,
    imageAlt: 'Olive tote bag resting on folded linen napkins',
    title: 'River canvas tote · olive',
    description:
      'Reinforced 18oz cotton, leather straps long enough for a coat. Ships flat inside a Kraft mailer.',
    price: 78,
    rating: 4.6,
    reviewCount: 214,
  },
  {
    id: 'steel-mugs',
    category: 'kitchen',
    imageUrl: '/favicon.svg',
    imageAlt: 'Stack of two brushed steel mugs on a birch tray',
    title: 'Arctic mugs · pair',
    description:
      'Double-wall insulated with a soft satin finish. Fits standard cup holders and survives the dishwasher.',
    price: 36,
    rating: 4.2,
    reviewCount: 89,
  },
  {
    id: 'buds',
    category: 'electronics',
    imageUrl: reactLogo,
    imageAlt: 'In-ear earbuds in matte graphite with charging capsule',
    title: 'Lumen wireless earbuds',
    description:
      'Hybrid noise control, IPX5 sweat rating, roughly 8-hour buds plus 28 from the capsule on a charge.',
    price: 159,
    rating: 3.9,
    reviewCount: 1503,
  },
  {
    id: 'throw',
    category: 'home',
    imageUrl: viteLogo,
    imageAlt: 'Folded chunky knit throw draped across a couch arm',
    title: 'Nord fleece throw · fog',
    description:
      'Lofty recycled blend that reads warm without feeling heavy—dry clean sparingly so the loft stays lofty.',
    price: 129,
    currency: 'EUR',
    rating: 5,
    reviewCount: 64,
    addDisabled: true,
  },
  {
    id: 'lamp',
    category: 'home',
    imageUrl: '/favicon.svg',
    imageAlt: 'Minimal desk lamp with warm LED bar and swivel base',
    title: 'Halo pivot desk lamp',
    description:
      'Touch dimmer, 2700K flood for late typing sessions. Includes USB-C cube in the carton.',
    price: 94,
    rating: 4.4,
    reviewCount: 331,
  },
  {
    id: 'notebook',
    category: 'stationery',
    imageUrl: reactLogo,
    imageAlt: 'Hardcover weekly planner beside a graphite pencil',
    title: 'Field planner · 12 month',
    description:
      'Thread-bound with acid-free grids, ribbon marker, tear-out shopping lists sprinkled through the spreads.',
    price: 32,
    rating: 4.75,
    reviewCount: 42,
  },
  {
    id: 'daypack',
    category: 'accessories',
    imageUrl: '/favicon.svg',
    imageAlt: 'Compact daypack with water bottle side pockets',
    title: 'Summit roll-top daypack',
    description:
      'Weather-sealed zip, padded laptop sleeve, and reflective hits for dusk commutes. 22L expanded volume.',
    price: 118,
    rating: 4.5,
    reviewCount: 176,
  },
  {
    id: 'kettle',
    category: 'kitchen',
    imageUrl: viteLogo,
    imageAlt: 'Electric kettle with brushed steel body',
    title: 'Rapid boil kettle · 1.7L',
    description: 'Auto shut-off, 360° base, and a wide mouth for easy descaling between tea seasons.',
    price: 52,
    rating: 4.1,
    reviewCount: 203,
  },
  {
    id: 'speaker',
    category: 'electronics',
    imageUrl: reactLogo,
    imageAlt: 'Portable Bluetooth speaker on a desk',
    title: 'Pulse mini speaker',
    description: 'Room-filling stereo pair mode, 14-hour battery, and IP67 for patio playlists.',
    price: 89,
    rating: 4.3,
    reviewCount: 512,
  },
]

type SortKey = 'featured' | 'price-asc' | 'price-desc' | 'title-asc'

function readSimulatedLoadError(): boolean {
  if (typeof window === 'undefined') return false
  return new URLSearchParams(window.location.search).get('simulateProductSearchError') === '1'
}

const PRODUCT_CATEGORIES: ProductCategory[] = ['accessories', 'kitchen', 'electronics', 'home', 'stationery']

function categoryLabel(c: ProductCategory): string {
  const labels: Record<ProductCategory, string> = {
    accessories: 'Accessories',
    kitchen: 'Kitchen',
    electronics: 'Electronics',
    home: 'Home',
    stationery: 'Stationery',
  }
  return labels[c]
}

export function ProductCardDemoPage() {
  const [cartQty, setCartQty] = useState(0)
  const [lastAddedTitle, setLastAddedTitle] = useState<string | null>(null)
  const [loadError, setLoadError] = useState(readSimulatedLoadError)

  const [searchQuery, setSearchQuery] = useState('')
  const [category, setCategory] = useState<'all' | ProductCategory>('all')
  const [minPrice, setMinPrice] = useState('')
  const [maxPrice, setMaxPrice] = useState('')
  const [sort, setSort] = useState<SortKey>('featured')
  const [page, setPage] = useState(1)

  const introId = useId()
  const searchFormId = useId()

  const addToCart = useCallback((title: string) => {
    setCartQty((n) => n + 1)
    setLastAddedTitle(title)
  }, [])

  useEffect(() => {
    if (!lastAddedTitle) return undefined
    const id = window.setTimeout(() => setLastAddedTitle(null), 2600)
    return () => window.clearTimeout(id)
  }, [lastAddedTitle])

  useEffect(() => {
    setPage(1)
  }, [searchQuery, category, minPrice, maxPrice, sort])

  const filteredSorted = useMemo(() => {
    const q = searchQuery.trim().toLowerCase()
    const min = minPrice.trim() === '' ? null : Number(minPrice)
    const max = maxPrice.trim() === '' ? null : Number(maxPrice)

    const list = SAMPLE_PRODUCTS.filter((p) => {
      if (q) {
        const blob = `${p.title} ${p.description}`.toLowerCase()
        if (!blob.includes(q)) return false
      }
      if (category !== 'all' && p.category !== category) return false
      if (min !== null && !Number.isNaN(min) && p.price < min) return false
      if (max !== null && !Number.isNaN(max) && p.price > max) return false
      return true
    })

    const next = [...list]
    if (sort === 'price-asc') next.sort((a, b) => a.price - b.price)
    else if (sort === 'price-desc') next.sort((a, b) => b.price - a.price)
    else if (sort === 'title-asc') next.sort((a, b) => a.title.localeCompare(b.title))
    return next
  }, [searchQuery, category, minPrice, maxPrice, sort])

  const totalPages = Math.max(1, Math.ceil(filteredSorted.length / PAGE_SIZE))
  const safePage = Math.min(page, totalPages)
  const pageSlice = useMemo(() => {
    const start = (safePage - 1) * PAGE_SIZE
    return filteredSorted.slice(start, start + PAGE_SIZE)
  }, [filteredSorted, safePage])

  useEffect(() => {
    if (page !== safePage) setPage(safePage)
  }, [page, safePage])

  const cartSummary = useMemo(() => `${cartQty} ${cartQty === 1 ? 'item' : 'items'} in cart`, [cartQty])

  const statusMessage =
    lastAddedTitle !== null ? `Added ${lastAddedTitle}. ${cartSummary}` : cartSummary

  function onSearchSubmit(e: FormEvent<HTMLFormElement>): void {
    e.preventDefault()
  }

  return (
    <>
      <header className="mx-auto max-w-6xl pb-10 text-center">
        <p className="text-sm font-medium tracking-wide text-violet-600 uppercase dark:text-violet-400">
          Component demo
        </p>
        <h1 id={introId} className="mt-2 font-semibold text-3xl tracking-tight text-zinc-900 dark:text-zinc-50">
          Product cards grid
        </h1>
        <p className="mt-3 mx-auto max-w-2xl text-pretty text-zinc-600 text-base leading-relaxed dark:text-zinc-400">
          Responsive storefront-style layout showing ratings, localization-ready currency formatting, unavailable
          states, and tactile hover motion that respects prefers-reduced-motion. Use the controls below to search,
          filter, sort, and paginate the sample catalog.
        </p>
        <p aria-live="polite" className="mt-4 font-medium text-sm text-zinc-800 tabular-nums dark:text-zinc-200">
          {statusMessage}
        </p>
      </header>

      {loadError ? (
        <div
          role="alert"
          data-testid="product-search-error"
          className="mx-auto mb-10 max-w-2xl rounded-2xl border border-red-200 bg-red-50 p-6 text-left dark:border-red-900/60 dark:bg-red-950/40"
        >
          <h2 className="font-semibold text-lg text-red-900 dark:text-red-100">Something went wrong</h2>
          <p className="mt-2 text-red-800 text-sm dark:text-red-200/90">
            We could not load the product catalog. Check your connection and try again.
          </p>
          <button
            type="button"
            data-testid="product-search-retry"
            className="mt-4 inline-flex min-h-11 items-center justify-center rounded-xl bg-red-700 px-5 font-medium text-sm text-white transition-colors hover:bg-red-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500 focus-visible:ring-offset-2 dark:focus-visible:ring-offset-zinc-950"
            onClick={() => setLoadError(false)}
          >
            Retry
          </button>
        </div>
      ) : (
        <>
          <form
            id={searchFormId}
            role="search"
            aria-label="Product catalog filters"
            data-testid="product-search-form"
            className="mx-auto mb-10 max-w-6xl rounded-2xl border border-zinc-200/90 bg-white p-5 shadow-sm dark:border-zinc-700 dark:bg-zinc-900"
            onSubmit={onSearchSubmit}
          >
            <div className="flex flex-col gap-4 lg:flex-row lg:flex-wrap lg:items-end">
              <div className="min-w-[min(100%,16rem)] flex-1">
                <label htmlFor="product-search-input" className="block font-medium text-sm text-zinc-800 dark:text-zinc-200">
                  Search
                </label>
                <input
                  id="product-search-input"
                  data-testid="product-search-input"
                  type="search"
                  name="q"
                  enterKeyHint="search"
                  value={searchQuery}
                  onChange={(ev) => setSearchQuery(ev.target.value)}
                  placeholder="Search by title or description…"
                  className="mt-1 w-full rounded-xl border border-zinc-300 bg-white px-3 py-2.5 text-sm text-zinc-900 outline-none ring-violet-500/40 placeholder:text-zinc-400 focus:border-violet-500 focus:ring-2 dark:border-zinc-600 dark:bg-zinc-950 dark:text-zinc-50"
                />
              </div>

              <div className="min-w-[10rem]">
                <label htmlFor="product-category-filter" className="block font-medium text-sm text-zinc-800 dark:text-zinc-200">
                  Category
                </label>
                <select
                  id="product-category-filter"
                  data-testid="product-category-filter"
                  value={category}
                  onChange={(ev) => setCategory(ev.target.value as 'all' | ProductCategory)}
                  className="mt-1 w-full rounded-xl border border-zinc-300 bg-white px-3 py-2.5 text-sm text-zinc-900 outline-none focus:border-violet-500 focus:ring-2 focus:ring-violet-500/40 dark:border-zinc-600 dark:bg-zinc-950 dark:text-zinc-50"
                >
                  <option value="all">All categories</option>
                  {PRODUCT_CATEGORIES.map((c) => (
                    <option key={c} value={c}>
                      {categoryLabel(c)}
                    </option>
                  ))}
                </select>
              </div>

              <div className="flex flex-wrap gap-3">
                <div className="w-[7rem]">
                  <label htmlFor="product-min-price" className="block font-medium text-sm text-zinc-800 dark:text-zinc-200">
                    Min price
                  </label>
                  <input
                    id="product-min-price"
                    data-testid="product-min-price"
                    type="number"
                    inputMode="decimal"
                    min={0}
                    step={1}
                    placeholder="Any"
                    value={minPrice}
                    onChange={(ev) => setMinPrice(ev.target.value)}
                    className="mt-1 w-full rounded-xl border border-zinc-300 bg-white px-3 py-2.5 text-sm tabular-nums text-zinc-900 outline-none focus:border-violet-500 focus:ring-2 focus:ring-violet-500/40 dark:border-zinc-600 dark:bg-zinc-950 dark:text-zinc-50"
                  />
                </div>
                <div className="w-[7rem]">
                  <label htmlFor="product-max-price" className="block font-medium text-sm text-zinc-800 dark:text-zinc-200">
                    Max price
                  </label>
                  <input
                    id="product-max-price"
                    data-testid="product-max-price"
                    type="number"
                    inputMode="decimal"
                    min={0}
                    step={1}
                    placeholder="Any"
                    value={maxPrice}
                    onChange={(ev) => setMaxPrice(ev.target.value)}
                    className="mt-1 w-full rounded-xl border border-zinc-300 bg-white px-3 py-2.5 text-sm tabular-nums text-zinc-900 outline-none focus:border-violet-500 focus:ring-2 focus:ring-violet-500/40 dark:border-zinc-600 dark:bg-zinc-950 dark:text-zinc-50"
                  />
                </div>
              </div>

              <div className="min-w-[12rem] flex-1">
                <label htmlFor="product-sort" className="block font-medium text-sm text-zinc-800 dark:text-zinc-200">
                  Sort
                </label>
                <select
                  id="product-sort"
                  data-testid="product-sort"
                  value={sort}
                  onChange={(ev) => setSort(ev.target.value as SortKey)}
                  className="mt-1 w-full rounded-xl border border-zinc-300 bg-white px-3 py-2.5 text-sm text-zinc-900 outline-none focus:border-violet-500 focus:ring-2 focus:ring-violet-500/40 dark:border-zinc-600 dark:bg-zinc-950 dark:text-zinc-50"
                >
                  <option value="featured">Featured</option>
                  <option value="price-asc">Price: low to high</option>
                  <option value="price-desc">Price: high to low</option>
                  <option value="title-asc">Title: A–Z</option>
                </select>
              </div>
            </div>

            <p className="mt-4 text-sm text-zinc-600 dark:text-zinc-400" role="status" data-testid="product-results-count">
              Showing {filteredSorted.length === 0 ? 0 : (safePage - 1) * PAGE_SIZE + 1}–
              {Math.min(safePage * PAGE_SIZE, filteredSorted.length)} of {filteredSorted.length} products
            </p>
          </form>

          {filteredSorted.length === 0 ? (
            <p
              role="status"
              data-testid="product-empty-state"
              className="mx-auto max-w-xl rounded-2xl border border-dashed border-zinc-300 bg-zinc-50 px-6 py-10 text-center text-zinc-700 dark:border-zinc-600 dark:bg-zinc-900/50 dark:text-zinc-300"
            >
              No products match your filters. Try clearing the search or widening the price range.
            </p>
          ) : (
            <>
              <div
                className="mx-auto grid max-w-6xl grid-cols-1 gap-8 md:grid-cols-2 xl:grid-cols-3"
                role="list"
                aria-describedby={introId}
                data-testid="product-search-results"
              >
                {pageSlice.map((p) => (
                  <div key={p.id} role="listitem" className="h-full min-w-0" data-testid={`product-card-${p.id}`}>
                    <ProductCard
                      imageUrl={p.imageUrl}
                      imageAlt={p.imageAlt}
                      title={p.title}
                      description={p.description}
                      price={p.price}
                      currency={p.currency}
                      rating={p.rating}
                      reviewCount={p.reviewCount}
                      addToCartDisabled={p.addDisabled}
                      onAddToCart={p.addDisabled ? undefined : () => addToCart(p.title)}
                    />
                  </div>
                ))}
              </div>

              {totalPages > 1 ? (
                <nav
                  aria-label="Product results pagination"
                  data-testid="product-pagination"
                  className="mx-auto mt-10 flex max-w-6xl flex-wrap items-center justify-center gap-4"
                >
                  <button
                    type="button"
                    className="inline-flex min-h-11 min-w-[7rem] items-center justify-center rounded-xl border border-zinc-300 bg-white px-4 font-medium text-sm text-zinc-900 transition-colors hover:bg-zinc-50 disabled:cursor-not-allowed disabled:opacity-45 dark:border-zinc-600 dark:bg-zinc-900 dark:text-zinc-100 dark:hover:bg-zinc-800"
                    disabled={safePage <= 1}
                    onClick={() => setPage((p) => Math.max(1, p - 1))}
                  >
                    Previous
                  </button>
                  <span className="text-sm text-zinc-600 tabular-nums dark:text-zinc-400" data-testid="product-page-indicator">
                    Page {safePage} of {totalPages}
                  </span>
                  <button
                    type="button"
                    className="inline-flex min-h-11 min-w-[7rem] items-center justify-center rounded-xl border border-zinc-300 bg-white px-4 font-medium text-sm text-zinc-900 transition-colors hover:bg-zinc-50 disabled:cursor-not-allowed disabled:opacity-45 dark:border-zinc-600 dark:bg-zinc-900 dark:text-zinc-100 dark:hover:bg-zinc-800"
                    disabled={safePage >= totalPages}
                    onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                  >
                    Next
                  </button>
                </nav>
              ) : null}
            </>
          )}
        </>
      )}
    </>
  )
}
