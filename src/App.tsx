import { SiteNavbar } from './components/SiteNavbar.tsx'
import viteLogo from './assets/vite.svg'
import { AnalyticsDashboardDemoPage } from './pages/AnalyticsDashboardDemoPage.tsx'
import { KanbanBoardDemoPage } from './pages/KanbanBoardDemoPage.tsx'
import { ProductCardDemoPage } from './pages/ProductCardDemoPage.tsx'
import { SettingsPanelDemoPage } from './pages/SettingsPanelDemoPage.tsx'
import { SocialFeedDemoPage } from './pages/SocialFeedDemoPage.tsx'
import { TaskDashboardPage } from './pages/TaskDashboardPage.tsx'
import { UserProfileDemoPage } from './pages/UserProfileDemoPage.tsx'

export default function App() {
  return (
    <div className="min-h-dvh bg-zinc-50 dark:bg-zinc-950">
      <SiteNavbar
        brandLabel="Component lab"
        brandHref="#"
        logo={<img src={viteLogo} alt="" width={28} height={28} className="h-7 w-7" aria-hidden />}
        menuItems={[
          { label: 'User profiles', href: '#user-profiles' },
          { label: 'Product cards', href: '#product-cards' },
          { label: 'Task dashboard', href: '#task-dashboard' },
          { label: 'Kanban', href: '#kanban-board' },
          { label: 'Social feed', href: '#social-feed' },
          { label: 'Settings panel', href: '#settings-panel' },
          { label: 'Analytics', href: '#analytics-dashboard' },
          { label: 'Docs', href: 'https://vite.dev/guide/' },
        ]}
        searchPlaceholder="Search components…"
        onSearchSubmit={(_query) => {
          if (!_query) return
        }}
        user={{
          name: 'Jamie Okada',
          hint: 'Pro plan',
          avatarUrl: '/favicon.svg',
          menuItems: [
            { id: 'acct', label: 'Account settings', href: '#' },
            { id: 'orders', label: 'Orders', href: '#' },
            { id: 'sign-out', label: 'Sign out', onClick: () => {} },
          ],
        }}
      />

      <main className="px-4 pb-12 pt-6">
        <section
          id="user-profiles"
          className="scroll-mt-20"
          aria-label="User profile component showcase"
        >
          <UserProfileDemoPage />
        </section>

        <section
          id="product-cards"
          className="mx-auto mt-16 max-w-6xl scroll-mt-20 border-zinc-200 border-t pt-16 dark:border-zinc-800"
          aria-label="Product card component showcase"
        >
          <ProductCardDemoPage />
        </section>

        <section id="task-dashboard" className="scroll-mt-20" aria-label="Task management dashboard showcase">
          <div className="mx-auto mt-16 max-w-6xl border-zinc-200 border-t pt-16 dark:border-zinc-800">
            <TaskDashboardPage />
          </div>
        </section>

        <section
          id="kanban-board"
          className="mx-auto mt-16 max-w-6xl scroll-mt-20 border-zinc-200 border-t pt-16 dark:border-zinc-800"
          aria-label="Kanban board component showcase"
        >
          <KanbanBoardDemoPage />
        </section>

        <section
          id="social-feed"
          className="mx-auto mt-16 max-w-6xl scroll-mt-20 border-zinc-200 border-t pt-16 dark:border-zinc-800"
          aria-label="Social media feed component showcase"
        >
          <SocialFeedDemoPage />
        </section>

        <section id="settings-panel" className="scroll-mt-20" aria-label="Settings panel showcase">
          <div className="mx-auto mt-16 max-w-6xl border-zinc-200 border-t pt-16 dark:border-zinc-800">
            <SettingsPanelDemoPage />
          </div>
        </section>

        <section id="analytics-dashboard" className="scroll-mt-20" aria-label="Analytics dashboard showcase">
          <div className="mx-auto mt-16 max-w-6xl border-zinc-200 border-t pt-16 dark:border-zinc-800">
            <AnalyticsDashboardDemoPage />
          </div>
        </section>
      </main>
    </div>
  )
}
