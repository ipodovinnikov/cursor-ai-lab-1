import { type FormEvent, type ReactNode, useEffect, useId, useRef, useState } from 'react'

export type SiteNavbarMenuItem = {
  label: string
  href: string
}

export type SiteNavbarUserAction =
  | { id: string; label: string; href: string }
  | { id: string; label: string; onClick: () => void }

export type SiteNavbarProps = {
  /** Visually emphasized brand; falls back to `brandLabel` text */
  logo?: ReactNode
  brandLabel: string
  brandHref?: string
  menuItems: SiteNavbarMenuItem[]
  searchPlaceholder?: string
  onSearchSubmit?: (query: string) => void
  user: {
    name: string
    hint?: string
    avatarUrl?: string
    menuItems: SiteNavbarUserAction[]
  }
  className?: string
}

function cn(...parts: Array<string | false | undefined>): string {
  return parts.filter(Boolean).join(' ')
}

function initialsFromName(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean)
  if (parts.length === 0) return '?'
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase()
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase()
}

const SEARCH_INPUT_CLASS =
  'w-full min-h-11 rounded-xl border border-zinc-200 bg-white/90 px-4 py-2 text-sm text-zinc-900 shadow-inner outline-none ring-violet-500/30 transition-[box-shadow,transform] placeholder:text-zinc-400 motion-safe:active:scale-[0.99] focus:border-violet-400 focus:ring-2 dark:border-zinc-700 dark:bg-zinc-900/90 dark:text-zinc-100 dark:focus:border-violet-500 dark:focus:ring-violet-500/40'

function NavbarSearchField({
  controlId,
  placeholder,
}: {
  controlId: string
  placeholder: string
}) {
  return (
    <>
      <label htmlFor={controlId} className="sr-only">
        Search site
      </label>
      <input
        id={controlId}
        name="q"
        type="search"
        placeholder={placeholder}
        enterKeyHint="search"
        className={SEARCH_INPUT_CLASS}
        autoComplete="off"
      />
    </>
  )
}

function NavbarUserChevron({ expanded }: { expanded: boolean }) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 20 20"
      fill="currentColor"
      className={cn(
        'h-4 w-4 shrink-0 text-zinc-500 transition-transform duration-200 motion-reduce:transition-none dark:text-zinc-400',
        expanded ? 'motion-safe:-rotate-180' : '',
      )}
      aria-hidden
    >
      <path
        fillRule="evenodd"
        d="M5.22 8.22a.75.75 0 0 1 1.06 0L10 11.94l3.72-3.72a.75.75 0 1 1 1.06 1.06l-4.25 4.25a.75.75 0 0 1-1.06 0L5.22 9.28a.75.75 0 0 1 0-1.06Z"
        clipRule="evenodd"
      />
    </svg>
  )
}

export function SiteNavbar({
  logo,
  brandLabel,
  brandHref = '/',
  menuItems,
  searchPlaceholder = 'Search…',
  onSearchSubmit,
  user,
  className,
}: SiteNavbarProps) {
  const [scrolled, setScrolled] = useState(false)
  const [mobileOpen, setMobileOpen] = useState(false)
  const [userOpen, setUserOpen] = useState(false)

  const userPanelRef = useRef<HTMLDivElement>(null)
  const userToggleRef = useRef<HTMLButtonElement>(null)
  const mobileToggleRef = useRef<HTMLButtonElement>(null)
  const mobilePanelRef = useRef<HTMLDivElement>(null)

  const ids = useId()
  const brandHeadingId = `brand-${ids}`
  const desktopSearchId = `search-desktop-${ids}`
  const mobileSearchId = `search-mobile-${ids}`
  const mobilePanelId = `mobile-panel-${ids}`

  useEffect(() => {
    const onScroll = (): void => {
      setScrolled(window.scrollY > 6)
    }
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  useEffect(() => {
    if (!mobileOpen) return
    const prev = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      document.body.style.overflow = prev
    }
  }, [mobileOpen])

  useEffect(() => {
    if (!mobileOpen || !mobilePanelRef.current) return
    const first = mobilePanelRef.current.querySelector<HTMLElement>(
      'a[href], button:not([disabled])',
    )
    queueMicrotask(() => first?.focus())
  }, [mobileOpen])

  useEffect(() => {
    if (!userOpen) return

    function onMouseDown(ev: MouseEvent): void {
      const el = userPanelRef.current
      const tg = ev.target as Node | null
      if (tg && el && !el.contains(tg) && !userToggleRef.current?.contains(tg)) {
        setUserOpen(false)
      }
    }

    document.addEventListener('mousedown', onMouseDown)
    return () => document.removeEventListener('mousedown', onMouseDown)
  }, [userOpen])

  useEffect(() => {
    function onKey(ev: KeyboardEvent): void {
      if (ev.key !== 'Escape') return

      setUserOpen((wasOpen) => {
        if (wasOpen) queueMicrotask(() => userToggleRef.current?.focus())
        return false
      })

      setMobileOpen((wasOpen) => {
        if (wasOpen) queueMicrotask(() => mobileToggleRef.current?.focus())
        return false
      })
    }
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [])

  const barSurface = cn(
    'border-b backdrop-blur-md transition-[border-color,box-shadow,background-color] duration-300 ease-out motion-reduce:duration-150',
    scrolled
      ? 'border-zinc-200/90 bg-white/92 shadow-[0_8px_30px_-12px_rgba(15,23,42,0.18)] dark:border-zinc-800 dark:bg-zinc-950/92 dark:shadow-black/35'
      : 'border-transparent bg-zinc-50/85 dark:bg-zinc-950/85',
  )

  const linkClass =
    'inline-flex min-h-10 items-center rounded-lg px-2 font-medium text-sm text-zinc-700 underline-offset-4 transition-colors duration-200 hover:text-zinc-950 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-500 focus-visible:ring-offset-2 dark:text-zinc-300 dark:hover:text-white dark:focus-visible:ring-offset-zinc-950'

  function onSearchFormSubmit(e: FormEvent<HTMLFormElement>): void {
    e.preventDefault()
    const fd = new FormData(e.currentTarget)
    const q = String(fd.get('q') ?? '').trim()
    onSearchSubmit?.(q)
  }

  const userDropdown = (
    <div ref={userPanelRef} className="relative">
      <button
        ref={userToggleRef}
        type="button"
        aria-expanded={userOpen}
        aria-haspopup="menu"
        aria-controls={`menu-${ids}`}
        onClick={() => setUserOpen((v) => !v)}
        className="flex min-h-11 max-w-[14rem] items-center gap-2 rounded-xl border border-zinc-200/90 bg-white/90 px-2 py-1.5 text-left transition-[box-shadow,transform,border-color] duration-200 motion-safe:active:scale-[0.98] hover:border-zinc-300 hover:shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-500 focus-visible:ring-offset-2 dark:border-zinc-700 dark:bg-zinc-900/90 dark:hover:border-zinc-600 dark:focus-visible:ring-offset-zinc-950"
      >
        {user.avatarUrl ? (
          <img
            src={user.avatarUrl}
            alt=""
            width={32}
            height={32}
            className="size-8 rounded-full object-cover ring-2 ring-white dark:ring-zinc-950"
          />
        ) : (
          <span className="flex size-8 items-center justify-center rounded-full bg-gradient-to-br from-violet-500 to-fuchsia-500 text-[11px] font-semibold text-white">
            {initialsFromName(user.name)}
          </span>
        )}
        <span className="min-w-0 flex-1 truncate">
          <span className="block truncate font-medium text-sm text-zinc-900 dark:text-zinc-50">
            {user.name}
          </span>
          {user.hint ? (
            <span className="block truncate text-xs text-zinc-500 dark:text-zinc-400">{user.hint}</span>
          ) : null}
        </span>
        <NavbarUserChevron expanded={userOpen} />
      </button>

      <div
        id={`menu-${ids}`}
        role="menu"
        aria-label="Account actions"
        className={cn(
          'absolute right-0 z-[60] mt-2 flex min-w-[12rem] flex-col gap-0.5 rounded-xl border border-zinc-200/90 bg-white/95 p-1.5 shadow-xl shadow-zinc-900/15 backdrop-blur-md transition-[opacity,transform] duration-200 ease-out motion-reduce:transition-none dark:border-zinc-700 dark:bg-zinc-950/96 dark:shadow-black/40',
          userOpen
            ? 'pointer-events-auto motion-safe:translate-y-0 motion-safe:opacity-100'
            : 'pointer-events-none invisible translate-y-1 opacity-0 motion-reduce:translate-y-0',
        )}
      >
        {user.menuItems.map((mi) =>
          'href' in mi ? (
            <a
              key={mi.id}
              role="menuitem"
              href={mi.href}
              className={cn(linkClass, 'w-full px-3 py-2')}
              onClick={() => setUserOpen(false)}
            >
              {mi.label}
            </a>
          ) : (
            <button
              key={mi.id}
              type="button"
              role="menuitem"
              className={cn(linkClass, 'w-full px-3 py-2 text-left')}
              onClick={() => {
                setUserOpen(false)
                mi.onClick()
              }}
            >
              {mi.label}
            </button>
          ),
        )}
      </div>
    </div>
  )

  return (
    <header className={cn('sticky top-0 z-[100]', className)}>
      <div className={barSurface}>
        <div className="mx-auto flex h-14 max-w-6xl items-center gap-4 px-4 sm:px-5">
          <a
            href={brandHref}
            className="group flex shrink-0 items-center gap-2 rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-500 focus-visible:ring-offset-2 dark:focus-visible:ring-offset-zinc-950"
            aria-labelledby={brandHeadingId}
          >
            <span id={brandHeadingId} className="sr-only">
              {brandLabel} home
            </span>
            <span aria-hidden className="flex transition-transform duration-200 motion-safe:group-hover:scale-105 motion-reduce:group-hover:scale-100">
              {logo ?? (
                <span className="rounded-lg bg-violet-600 px-2.5 py-1 font-semibold text-sm text-white">
                  {brandLabel.slice(0, 8)}
                </span>
              )}
            </span>
          </a>

          <nav className="hidden flex-wrap items-center gap-1 lg:flex" aria-label="Primary">
            {menuItems.map((item) => (
              <a key={`${item.href}-${item.label}`} href={item.href} className={linkClass}>
                {item.label}
              </a>
            ))}
          </nav>

          <form
            role="search"
            className="mx-auto hidden min-w-0 flex-1 lg:flex lg:mx-6"
            onSubmit={onSearchFormSubmit}
          >
            <NavbarSearchField controlId={desktopSearchId} placeholder={searchPlaceholder} />
          </form>

          <div className="hidden items-center lg:flex">{userDropdown}</div>

          <div className="ml-auto flex items-center lg:hidden">
            <button
              ref={mobileToggleRef}
              type="button"
              aria-expanded={mobileOpen}
              aria-controls={mobilePanelId}
              className={cn(
                'inline-flex size-11 shrink-0 items-center justify-center rounded-xl border transition-[transform,colors,box-shadow] duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-500 focus-visible:ring-offset-2 dark:focus-visible:ring-offset-zinc-950',
                mobileOpen
                  ? 'border-violet-400 bg-violet-50 text-violet-800 dark:border-violet-500 dark:bg-violet-950/50 dark:text-violet-200'
                  : 'border-zinc-200 bg-white/90 text-zinc-800 hover:border-zinc-300 dark:border-zinc-700 dark:bg-zinc-900/90 dark:text-zinc-100 dark:hover:border-zinc-600',
              )}
              onClick={() => setMobileOpen((v) => !v)}
            >
              <span className="sr-only">{mobileOpen ? 'Close menu' : 'Open menu'}</span>
              <svg
                xmlns="http://www.w3.org/2000/svg"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth={2}
                strokeLinecap="round"
                className="h-5 w-5 transition-transform duration-200 motion-reduce:transition-none"
                aria-hidden
              >
                {mobileOpen ? (
                  <path d="M6 18 18 6M6 6l12 12" />
                ) : (
                  <path d="M4 7h16M4 12h16M4 17h16" />
                )}
              </svg>
            </button>
          </div>
        </div>

        <div
          id={mobilePanelId}
          ref={mobilePanelRef}
          aria-hidden={!mobileOpen}
          className={cn(
            'border-t border-zinc-200/80 bg-zinc-50/95 backdrop-blur-md transition-[max-height,opacity,padding-block] duration-300 ease-out motion-reduce:transition-none motion-reduce:duration-150 dark:border-zinc-800/80 dark:bg-zinc-950/95 lg:hidden',
            mobileOpen
              ? 'max-h-[min(90vh,44rem)] overflow-y-auto px-4 py-4 opacity-100'
              : 'max-h-0 overflow-hidden py-0 opacity-0',
          )}
          inert={mobileOpen ? undefined : true}
        >
          <div className="mx-auto flex max-w-6xl flex-col gap-5">
            <form role="search" onSubmit={onSearchFormSubmit}>
              <NavbarSearchField controlId={mobileSearchId} placeholder={searchPlaceholder} />
            </form>
            <nav className="flex flex-col gap-1" aria-label="Mobile primary">
              {menuItems.map((item) => (
                <a
                  key={`m-${item.href}-${item.label}`}
                  href={item.href}
                  className={cn(linkClass, 'py-2')}
                  onClick={() => setMobileOpen(false)}
                >
                  {item.label}
                </a>
              ))}
            </nav>
            <div className="border-zinc-200 border-t pt-4 dark:border-zinc-800">
              <p className="mb-2 font-medium text-xs text-zinc-500 uppercase tracking-wide dark:text-zinc-400">
                Account
              </p>
              <div className="flex flex-col gap-1">
                {user.menuItems.map((mi) =>
                  'href' in mi ? (
                    <a
                      key={`mu-${mi.id}`}
                      href={mi.href}
                      className={cn(linkClass, 'py-2')}
                      onClick={() => setMobileOpen(false)}
                    >
                      {mi.label}
                    </a>
                  ) : (
                    <button
                      key={`mu-${mi.id}`}
                      type="button"
                      className={cn(linkClass, 'w-full py-2 text-left')}
                      onClick={() => {
                        setMobileOpen(false)
                        mi.onClick()
                      }}
                    >
                      {mi.label}
                    </button>
                  ),
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </header>
  )
}
