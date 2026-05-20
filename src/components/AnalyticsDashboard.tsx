import { type FormEvent, useId, useState } from 'react'

export type AnalyticsKpi = {
  id: string
  label: string
  value: string
  changeLabel?: string
  trend?: 'up' | 'down' | 'neutral'
  hint?: string
}

export type AnalyticsTableColumn = {
  /** Key on each row object */
  key: string
  header: string
  /** cell alignment */
  align?: 'left' | 'right'
  numeric?: boolean
}

export type AnalyticsTableRow = Record<string, string | number>

export type AnalyticsFilterValues = {
  dateFrom: string
  dateTo: string
  region: string
  channel: string
}

export type AnalyticsDashboardProps = {
  title?: string
  subtitle?: string
  kpis: AnalyticsKpi[]
  chartLineTitle?: string
  chartBarTitle?: string
  tableCaption: string
  tableColumns: AnalyticsTableColumn[]
  tableRows: AnalyticsTableRow[]
  initialFilters?: Partial<AnalyticsFilterValues>
  onFiltersApply?: (values: AnalyticsFilterValues) => void
  regionOptions?: ReadonlyArray<{ value: string; label: string }>
  channelOptions?: ReadonlyArray<{ value: string; label: string }>
  className?: string
}

function cn(...parts: Array<string | false | undefined>): string {
  return parts.filter(Boolean).join(' ')
}

const panel =
  'rounded-2xl border border-zinc-200/95 bg-white/98 p-5 shadow-sm dark:border-zinc-700/95 dark:bg-zinc-900/88 dark:shadow-none'

const input =
  'min-h-11 w-full rounded-xl border border-zinc-300 bg-white px-3 py-2 text-sm text-zinc-900 shadow-inner outline-none transition-[border-color,box-shadow] focus:border-violet-500 focus:ring-2 focus:ring-violet-400/45 dark:border-zinc-600 dark:bg-zinc-950 dark:text-zinc-50 dark:focus:border-violet-400 dark:focus:ring-violet-500/45'

const label =
  'block font-medium text-xs text-zinc-600 uppercase tracking-wide dark:text-zinc-400'

function KpiCard({ kpi }: { kpi: AnalyticsKpi }) {
  const trend =
    kpi.trend === 'up' ? 'Increasing' : kpi.trend === 'down' ? 'Decreasing' : kpi.trend === 'neutral' ? 'Neutral' : undefined

  return (
    <article
      className={cn(panel, 'motion-safe:hover:border-violet-300/92 motion-safe:transition-colors dark:motion-safe:hover:border-violet-600/72')}
      aria-labelledby={`kpi-${kpi.id}-t`}
    >
      <p id={`kpi-${kpi.id}-t`} className="font-semibold text-sm text-zinc-500 uppercase tracking-wide dark:text-zinc-400">
        {kpi.label}
      </p>
      <div className="mt-3 flex flex-wrap items-baseline gap-2">
        <p className="font-semibold text-3xl text-zinc-900 tabular-nums tracking-tight dark:text-zinc-50">{kpi.value}</p>
        {kpi.changeLabel ? (
          <span
            className={cn(
              'rounded-full px-2 py-0.5 font-medium text-xs',
              kpi.trend === 'up' && 'bg-emerald-500/17 text-emerald-900 dark:bg-emerald-500/26 dark:text-emerald-50',
              kpi.trend === 'down' && 'bg-red-500/16 text-red-950 dark:bg-red-500/24 dark:text-red-50',
              (kpi.trend === 'neutral' || !kpi.trend) && 'bg-zinc-500/14 text-zinc-800 dark:bg-zinc-600/43 dark:text-zinc-50',
            )}
            aria-label={[trend, kpi.changeLabel].filter(Boolean).join('. ')}
          >
            <span aria-hidden>{kpi.changeLabel}</span>
          </span>
        ) : null}
      </div>
      {kpi.hint ? <p className="mt-3 text-sm text-zinc-500 dark:text-zinc-400">{kpi.hint}</p> : null}
    </article>
  )
}

function SparklinePlaceholder({ title, subtitle }: { title: string; subtitle?: string }) {
  return (
    <figure className={`${panel} flex flex-col`}>
      <figcaption className="font-semibold text-zinc-900 dark:text-zinc-100">{title}</figcaption>
      {subtitle ? (
        <p className="mt-1 text-sm text-zinc-500 dark:text-zinc-400">{subtitle}</p>
      ) : null}
      <div
        role="img"
        aria-label={`${title} — interactive chart will render here`}
        className="mt-5 flex aspect-[21/9] max-h-[200px] min-h-[120px] w-full flex-col overflow-hidden rounded-xl bg-gradient-to-br from-zinc-100 via-white to-violet-100/94 ring-1 ring-zinc-200/98 ring-inset dark:from-zinc-900 dark:via-zinc-900 dark:to-violet-950/68 dark:ring-zinc-700"
      >
        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 140" className="size-full opacity-94" aria-hidden>
          <defs>
            <linearGradient id="analytics-spark-fill" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#7c3aed" stopOpacity={0.25} />
              <stop offset="100%" stopColor="#7c3aed" stopOpacity={0} />
            </linearGradient>
          </defs>
          <path
            d="M 0 110 L 48 88 96 102 144 58 192 72 240 36 288 52 336 24 400 44 L 400 140 L 0 140 Z"
            fill="url(#analytics-spark-fill)"
          />
          <path
            d="M 0 110 L 48 88 96 102 144 58 192 72 240 36 288 52 336 24 400 44"
            fill="none"
            stroke="#7c3aed"
            strokeWidth={2.5}
            strokeLinecap="round"
            strokeLinejoin="round"
            className="dark:stroke-violet-400"
          />
        </svg>
        <p className="border-zinc-200 border-t bg-white/75 px-3 py-2 text-center text-xs text-zinc-500 dark:border-zinc-700 dark:bg-zinc-950/65 dark:text-zinc-500">
          Chart library placeholder
        </p>
      </div>
    </figure>
  )
}

function BarChartPlaceholder({ title, subtitle }: { title: string; subtitle?: string }) {
  const bars = [42, 78, 55, 90, 64, 88, 70]
  return (
    <figure className={`${panel} flex flex-col`}>
      <figcaption className="font-semibold text-zinc-900 dark:text-zinc-100">{title}</figcaption>
      {subtitle ? (
        <p className="mt-1 text-sm text-zinc-500 dark:text-zinc-400">{subtitle}</p>
      ) : null}
      <div
        role="img"
        aria-label={`${title} — column chart placeholder`}
        className="mt-5 flex aspect-[21/9] max-h-[200px] min-h-[120px] w-full items-end justify-around gap-1.5 rounded-xl bg-gradient-to-br from-zinc-50 to-white px-5 pb-12 pt-6 ring-1 ring-zinc-200 ring-inset dark:from-zinc-950 dark:to-zinc-900 dark:ring-zinc-700"
      >
        {bars.map((h, i) => (
          <div key={i} className="flex flex-1 flex-col items-center justify-end gap-2">
            <div
              className="w-full max-w-[2.75rem] rounded-md bg-gradient-to-t from-violet-600 to-violet-400 opacity-93 shadow-inner dark:from-violet-700 dark:to-violet-400"
              style={{ height: `${h}%` }}
              aria-hidden
            />
            <span className="font-medium text-[10px] text-zinc-500 tabular-nums uppercase dark:text-zinc-600">
              Q{i + 1}
            </span>
          </div>
        ))}
      </div>
      <p className="mt-4 text-center text-xs text-zinc-500 dark:text-zinc-500">Grouped bars · replace with Chart.js / Recharts</p>
    </figure>
  )
}

function AnalyticsDataTable({
  caption,
  columns,
  rows,
  tableId,
}: {
  caption: string
  columns: AnalyticsTableColumn[]
  rows: AnalyticsTableRow[]
  tableId: string
}) {
  return (
    <div className={`${panel} p-0`}>
      <div className="border-zinc-200 border-b px-5 py-4 dark:border-zinc-700">
        <h3 className="font-semibold text-lg text-zinc-900 dark:text-zinc-50">{caption}</h3>
        <p className="sr-only" id={`${tableId}-desc`}>
          Sortable numeric and text columns showing recent performance by segment.
        </p>
      </div>
      <div className="overflow-x-auto">
        <table id={tableId} className="w-full min-w-[36rem] text-left text-sm" aria-describedby={`${tableId}-desc`}>
          <caption className="sr-only">{caption}</caption>
          <thead className="border-zinc-200 border-b bg-zinc-50/98 dark:border-zinc-700 dark:bg-zinc-900/95">
            <tr>
              {columns.map((col) => (
                <th
                  key={col.key}
                  scope="col"
                  className={cn(
                    'px-5 py-3 font-semibold text-xs text-zinc-600 uppercase tracking-wide dark:text-zinc-400',
                    col.align === 'right' && 'text-right',
                  )}
                >
                  {col.header}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-zinc-100 dark:divide-zinc-800">
            {rows.map((row, ri) => (
              <tr
                key={ri}
                className="motion-safe:transition-colors motion-safe:hover:bg-violet-50/56 dark:motion-safe:hover:bg-zinc-800/68"
              >
                {columns.map((col) => (
                  <td
                    key={col.key}
                    className={cn(
                      'px-5 py-3.5 text-zinc-800 dark:text-zinc-100',
                      col.align === 'right' && 'text-right tabular-nums',
                      col.numeric && 'tabular-nums',
                    )}
                  >
                    {row[col.key] ?? ''}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}

const DEFAULT_REGIONS = [
  { value: 'all', label: 'All regions' },
  { value: 'namer', label: 'North America' },
  { value: 'emea', label: 'EMEA' },
  { value: 'apac', label: 'APAC' },
] as const

const DEFAULT_CHANNELS = [
  { value: 'all', label: 'All channels' },
  { value: 'web', label: 'Web' },
  { value: 'mobile', label: 'Mobile apps' },
  { value: 'partner', label: 'Partner APIs' },
] as const

function defaultDateIso(daysAgo: number): string {
  const d = new Date()
  d.setUTCDate(d.getUTCDate() - daysAgo)
  return d.toISOString().slice(0, 10)
}

export function AnalyticsDashboard({
  title = 'Analytics overview',
  subtitle = 'Filters refine KPIs and the table preview below.',
  kpis,
  chartLineTitle = 'Revenue trend',
  chartBarTitle = 'Conversions by quarter',
  tableCaption,
  tableColumns,
  tableRows,
  initialFilters,
  onFiltersApply,
  regionOptions = DEFAULT_REGIONS,
  channelOptions = DEFAULT_CHANNELS,
  className,
}: AnalyticsDashboardProps) {
  const formId = useId().replace(/:/g, '')
  const tableId = `${formId}-table`

  const [filters, setFilters] = useState<AnalyticsFilterValues>(() => ({
    dateFrom: initialFilters?.dateFrom ?? defaultDateIso(30),
    dateTo: initialFilters?.dateTo ?? defaultDateIso(0),
    region: initialFilters?.region ?? 'all',
    channel: initialFilters?.channel ?? 'all',
  }))

  function applyFilters(e: FormEvent<HTMLFormElement>): void {
    e.preventDefault()
    onFiltersApply?.(filters)
  }

  function resetFilters(): void {
    const next: AnalyticsFilterValues = {
      dateFrom: defaultDateIso(30),
      dateTo: defaultDateIso(0),
      region: 'all',
      channel: 'all',
    }
    setFilters(next)
    onFiltersApply?.(next)
  }

  return (
    <div className={cn('space-y-8', className)}>
      <header className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h2 className="font-semibold text-2xl text-zinc-900 tracking-tight dark:text-zinc-50">{title}</h2>
          <p className="mt-1 max-w-2xl text-sm text-zinc-600 dark:text-zinc-400">{subtitle}</p>
        </div>
      </header>

      <section aria-labelledby={`${formId}-filter-heading`} className={`${panel} p-0`}>
        <div className="border-zinc-200 border-b px-5 py-4 dark:border-zinc-700">
          <h3 id={`${formId}-filter-heading`} className="font-semibold text-zinc-900 dark:text-zinc-100">
            Filters
          </h3>
          <p className="sr-only">
            Narrow results by reporting window, region, and channel. Apply to refresh dependent widgets.
          </p>
        </div>
        <form onSubmit={applyFilters} className="flex flex-wrap items-end gap-4 px-5 py-5">
          <fieldset className="contents">
            <legend className="sr-only">Reporting scope</legend>
            <div className="grid w-full gap-4 sm:grid-cols-2 xl:grid-cols-4 xl:gap-6">
              <div className="min-w-[10rem] sm:col-span-1">
                <label htmlFor={`${formId}-from`} className={label}>
                  Start date
                </label>
                <input
                  id={`${formId}-from`}
                  type="date"
                  className={`${input} mt-2`}
                  value={filters.dateFrom}
                  required
                  onChange={(ev) =>
                    setFilters((f): AnalyticsFilterValues => ({
                      ...f,
                      dateFrom: ev.target.value,
                    }))
                  }
                />
              </div>
              <div className="min-w-[10rem] sm:col-span-1">
                <label htmlFor={`${formId}-to`} className={label}>
                  End date
                </label>
                <input
                  id={`${formId}-to`}
                  type="date"
                  className={`${input} mt-2`}
                  value={filters.dateTo}
                  required
                  min={filters.dateFrom}
                  onChange={(ev) =>
                    setFilters((f): AnalyticsFilterValues => ({
                      ...f,
                      dateTo: ev.target.value,
                    }))
                  }
                />
              </div>
              <div className="min-w-[11rem] sm:col-span-1 xl:col-span-1">
                <label htmlFor={`${formId}-region`} className={label}>
                  Region
                </label>
                <select
                  id={`${formId}-region`}
                  className={`${input} mt-2`}
                  value={filters.region}
                  onChange={(ev) => setFilters((f) => ({ ...f, region: ev.target.value }))}
                >
                  {regionOptions.map((o) => (
                    <option key={o.value} value={o.value}>
                      {o.label}
                    </option>
                  ))}
                </select>
              </div>
              <div className="min-w-[11rem] sm:col-span-1 xl:col-span-1">
                <label htmlFor={`${formId}-channel`} className={label}>
                  Channel
                </label>
                <select
                  id={`${formId}-channel`}
                  className={`${input} mt-2`}
                  value={filters.channel}
                  onChange={(ev) => setFilters((f) => ({ ...f, channel: ev.target.value }))}
                >
                  {channelOptions.map((o) => (
                    <option key={o.value} value={o.value}>
                      {o.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </fieldset>

          <div className="flex w-full flex-col gap-2 sm:ml-auto sm:w-auto sm:flex-row sm:flex-wrap sm:justify-end xl:justify-end">
            <button
              type="button"
              onClick={resetFilters}
              className="inline-flex min-h-11 items-center justify-center rounded-xl border border-zinc-300 bg-white px-5 font-medium text-sm text-zinc-800 shadow-sm hover:bg-zinc-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-500 focus-visible:ring-offset-2 dark:border-zinc-600 dark:bg-zinc-950 dark:text-zinc-100 dark:focus-visible:ring-offset-zinc-900"
            >
              Reset range
            </button>
            <button
              type="submit"
              className="inline-flex min-h-11 items-center justify-center rounded-xl bg-violet-600 px-6 font-semibold text-sm text-white shadow-md hover:bg-violet-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-400 focus-visible:ring-offset-2 dark:bg-violet-500 dark:focus-visible:ring-offset-zinc-900"
            >
              Apply filters
            </button>
          </div>
        </form>
      </section>

      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4" aria-label="Key performance indicators">
        {kpis.map((kpi) => (
          <KpiCard key={kpi.id} kpi={kpi} />
        ))}
      </section>

      <section className="grid grid-cols-1 gap-6 xl:grid-cols-2" aria-label="Chart previews">
        <SparklinePlaceholder title={chartLineTitle} subtitle="Rolling 90-day revenue projection vs actuals · placeholder" />
        <BarChartPlaceholder title={chartBarTitle} subtitle="Segment share mix · placeholder" />
      </section>

      <section aria-labelledby={`${tableId}-heading`}>
        <h3 id={`${tableId}-heading`} className="sr-only">
          Data table · {tableCaption}
        </h3>
        <AnalyticsDataTable caption={tableCaption} columns={tableColumns} rows={tableRows} tableId={tableId} />
      </section>

      <p className="text-center text-xs text-zinc-500 dark:text-zinc-500" aria-hidden="true">
        Demo layout · swap placeholders for your BI stack · {filters.dateFrom} → {filters.dateTo} ·{' '}
        {[filters.region, filters.channel].filter((v) => v !== 'all').join(', ') || 'global scope'}
      </p>
    </div>
  )
}
