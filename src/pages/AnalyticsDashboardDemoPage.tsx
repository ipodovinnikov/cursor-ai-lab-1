import { AnalyticsDashboard } from '../components/AnalyticsDashboard.tsx'

const KPIS = [
  { id: 'rev', label: 'Net revenue', value: '$1.94M', changeLabel: '+6.8%', trend: 'up' as const, hint: 'vs trailing 90d' },
  { id: 'conv', label: 'Conversion rate', value: '3.42%', changeLabel: '−0.4pp', trend: 'down' as const, hint: 'Checkout funnel' },
  { id: 'sessions', label: 'Sessions', value: '892K', changeLabel: '+2.1%', trend: 'neutral' as const, hint: 'Unique devices' },
  { id: 'churn', label: 'Monthly churn', value: '2.06%', changeLabel: 'Goal <2%', trend: 'neutral' as const },
]

const COLUMNS = [
  { key: 'segment', header: 'Segment' },
  { key: 'revenue', header: 'Revenue', align: 'right' as const },
  { key: 'sessions', header: 'Sessions', align: 'right' as const, numeric: true },
  { key: 'conversion', header: 'Conv.', align: 'right' as const },
  { key: 'mom', header: 'MoM Δ', align: 'right' as const },
]

const ROWS = [
  { segment: 'Self-serve SaaS', revenue: '$540K', sessions: '211K', conversion: '3.9%', mom: '+9.2%' },
  { segment: 'Enterprise pilots', revenue: '$412K', sessions: '31K', conversion: '1.9%', mom: '+3.0%' },
  { segment: 'Marketplace referrals', revenue: '$268K', sessions: '120K', conversion: '2.8%', mom: '−1.8%' },
  { segment: 'Partner embeds', revenue: '$318K', sessions: '48K', conversion: '4.5%', mom: '+5.4%' },
  { segment: 'Mobile native', revenue: '$401K', sessions: '186K', conversion: '2.9%', mom: '+0.6%' },
]

export function AnalyticsDashboardDemoPage() {
  return (
    <>
      <header className="mx-auto max-w-6xl pb-10 text-center">
        <p className="font-medium text-sm text-violet-600 uppercase tracking-wide dark:text-violet-400">Component demo</p>
        <h1 className="mt-2 font-semibold text-3xl text-zinc-900 tracking-tight dark:text-zinc-50">
          Analytics dashboard
        </h1>
        <p className="mt-3 text-pretty text-zinc-600 dark:text-zinc-400">
          KPI strip, illustrative chart placeholders, scope filters with date inputs, and a responsive data table—all using
          system dark mode via Tailwind <code className="text-xs">dark:</code> utilities.
        </p>
      </header>

      <AnalyticsDashboard
        className="mx-auto max-w-6xl rounded-3xl border border-zinc-200/95 bg-zinc-50/88 p-6 shadow-lg shadow-zinc-900/8 backdrop-blur-sm dark:border-zinc-700/95 dark:bg-zinc-950/76 dark:shadow-black/72 sm:p-8"
        kpis={KPIS}
        tableCaption="Performance by acquisition segment"
        tableColumns={COLUMNS}
        tableRows={ROWS}
        chartLineTitle="Revenue trajectory"
        chartBarTitle="Engagement mix"
        onFiltersApply={(f) => {
          console.info('Analytics filters:', f)
        }}
      />
    </>
  )
}
