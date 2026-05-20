import { type CSSProperties, useId } from 'react'

export type ProductCardProps = {
  imageUrl: string
  /** Required for screen readers and when the image fails to load */
  imageAlt: string
  title: string
  description: string
  /** Price in major currency units (e.g. dollars, not cents) */
  price: number
  /** ISO 4217 currency code */
  currency?: string
  /** 0–5 inclusive; fractions render as partial stars */
  rating: number
  /** Included in the accessible rating summary */
  reviewCount?: number
  onAddToCart?: () => void
  addToCartDisabled?: boolean
  className?: string
}

function formatPrice(amount: number, currency: string): string {
  return new Intl.NumberFormat(undefined, {
    style: 'currency',
    currency,
    currencyDisplay: 'narrowSymbol',
  }).format(amount)
}

type StarFill = 'empty' | 'half' | 'full'

function starFillAtIndex(indexZeroBased: number, rating: number): StarFill {
  const boundary = rating - indexZeroBased
  if (boundary >= 1) return 'full'
  if (boundary >= 0.5) return 'half'
  return 'empty'
}

function StarShape({ fill }: { fill: StarFill }) {
  const gradId = `star-half-${useId().replace(/:/g, '')}`
  let fillProp: CSSProperties['fill'] | string = 'none'

  if (fill === 'full') fillProp = 'currentColor'
  else if (fill === 'half') fillProp = `url(#${gradId})`

  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 20 20"
      className="h-5 w-5 shrink-0 text-amber-500"
      aria-hidden="true"
      focusable="false"
    >
      {fill === 'half' ? (
        <defs>
          <linearGradient id={gradId} x1="0" x2="1" y1="0" y2="0">
            <stop offset="50%" stopColor="currentColor" />
            <stop offset="50%" stopColor="currentColor" stopOpacity={0} />
          </linearGradient>
        </defs>
      ) : null}
      <path
        fill={fillProp}
        stroke="currentColor"
        strokeOpacity={fill === 'empty' ? 0.35 : 0.15}
        strokeWidth={1}
        d="m10 1.67 2.72 5.72 6.42.93-4.71 4.59 1.12 6.62L10 16.73l-5.56 3.82 1.11-6.62L.86 8.33l6.43-.93L10 1.67Z"
      />
    </svg>
  )
}

function RatingDisplay({
  rating,
  reviewCount,
}: {
  rating: number
  reviewCount?: number
}) {
  const clamped = Math.min(5, Math.max(0, rating))
  const roundedLabel = Math.round(clamped * 10) / 10
  const summary =
    reviewCount !== undefined
      ? `${roundedLabel} out of 5 stars, ${reviewCount} reviews`
      : `${roundedLabel} out of 5 stars`

  return (
    <div className="flex flex-wrap items-center gap-2">
      <div className="flex items-center gap-0.5" role="img" aria-label={summary}>
        {Array.from({ length: 5 }, (_, i) => (
          <StarShape key={i} fill={starFillAtIndex(i, clamped)} />
        ))}
      </div>
      <span aria-hidden="true" className="text-sm text-zinc-600 tabular-nums dark:text-zinc-400">
        {roundedLabel.toFixed(1)}
        {reviewCount !== undefined ? (
          <span className="text-zinc-500 dark:text-zinc-500">
            {' '}
            ({reviewCount.toLocaleString()})
          </span>
        ) : null}
      </span>
    </div>
  )
}

export function ProductCard({
  imageUrl,
  imageAlt,
  title,
  description,
  price,
  currency = 'USD',
  rating,
  reviewCount,
  onAddToCart,
  addToCartDisabled = false,
  className = '',
}: ProductCardProps) {
  const titleId = useId()
  const descId = useId()
  const priceFormatted = formatPrice(price, currency)
  const addLabel = `Add ${title} to cart`

  return (
    <article
      aria-labelledby={titleId}
      aria-describedby={descId}
      className={`group flex h-full flex-col overflow-hidden rounded-2xl border border-zinc-200/90 bg-white shadow-sm transition-[box-shadow,transform] duration-300 ease-out motion-safe:hover:-translate-y-1 motion-safe:hover:shadow-lg motion-reduce:hover:translate-y-0 dark:border-zinc-700 dark:bg-zinc-900 dark:motion-safe:hover:shadow-black/40 ${className}`.trim()}
    >
      <div className="relative aspect-[4/3] overflow-hidden bg-zinc-100 dark:bg-zinc-800">
        <img
          src={imageUrl}
          alt={imageAlt}
          className="h-full w-full object-cover motion-safe:transition-transform motion-safe:duration-500 motion-safe:ease-out motion-safe:group-hover:scale-105 motion-reduce:group-hover:scale-100"
          loading="lazy"
          decoding="async"
          sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 400px"
        />
      </div>

      <div className="flex flex-1 flex-col gap-3 p-5">
        <div className="space-y-1">
          <h2 id={titleId} className="font-semibold text-lg text-zinc-900 tracking-tight dark:text-zinc-50">
            {title}
          </h2>
          <p id={descId} className="line-clamp-3 text-sm text-zinc-600 leading-snug dark:text-zinc-400">
            {description}
          </p>
        </div>

        <RatingDisplay rating={rating} reviewCount={reviewCount} />

        <div className="mt-auto flex flex-col gap-3 pt-2 sm:flex-row sm:items-end sm:justify-between">
          <p className="font-semibold text-xl text-zinc-900 tabular-nums tracking-tight dark:text-zinc-50">
            <span className="sr-only">Price: </span>
            {priceFormatted}
          </p>
          <button
            type="button"
            onClick={onAddToCart}
            disabled={addToCartDisabled}
            aria-label={addLabel}
            aria-describedby={descId}
            className="inline-flex min-h-11 w-full shrink-0 items-center justify-center rounded-xl bg-violet-600 px-5 font-medium text-white text-sm transition-[background-color,transform,box-shadow] duration-200 ease-out motion-safe:active:scale-[0.98] hover:bg-violet-700 hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-500 focus-visible:ring-offset-2 motion-reduce:transition-colors dark:focus-visible:ring-offset-zinc-900 disabled:cursor-not-allowed disabled:opacity-50 sm:w-auto sm:min-w-[9.5rem]"
          >
            Add to Cart
          </button>
        </div>
      </div>
    </article>
  )
}
