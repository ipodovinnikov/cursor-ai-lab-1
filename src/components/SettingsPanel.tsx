import { type FormEvent, type KeyboardEvent, type ReactNode, useCallback, useEffect, useId, useMemo, useRef, useState } from 'react'

const TAB_KEYS = ['profile', 'notifications', 'privacy', 'appearance'] as const
export type SettingsTabKey = (typeof TAB_KEYS)[number]

export type ProfileFormValues = {
  displayName: string
  username: string
  email: string
  timezone: string
  bio: string
}

export type NotificationFormValues = {
  emailProductUpdates: boolean
  emailWeeklyDigest: boolean
  pushMentions: boolean
  pushProjectActivity: boolean
  quietHoursEnabled: boolean
}

export type PrivacyFormValues = {
  profileVisibility: 'public' | 'team_only' | 'private'
  showEmail: boolean
  allowTeamInvites: boolean
  analyticsCookies: boolean
}

export type AppearanceFormValues = {
  themePreference: 'system' | 'light' | 'dark'
  sidebarDensity: 'comfortable' | 'compact'
  reduceMotionPref: boolean
  dateFormat: 'locale' | 'iso' | 'us'
}

export type SettingsPanelProps = {
  defaultProfile?: Partial<ProfileFormValues>
  defaultNotifications?: Partial<NotificationFormValues>
  defaultPrivacy?: Partial<PrivacyFormValues>
  defaultAppearance?: Partial<AppearanceFormValues>
  onSaveProfile?: (v: ProfileFormValues) => void
  onSaveNotifications?: (v: NotificationFormValues) => void
  onSavePrivacy?: (v: PrivacyFormValues) => void
  onSaveAppearance?: (v: AppearanceFormValues) => void
  className?: string
}

function cn(...parts: Array<string | false | undefined>): string {
  return parts.filter(Boolean).join(' ')
}

const card =
  'rounded-2xl border border-zinc-200/98 bg-white/98 p-6 shadow-zinc-900 shadow-sm backdrop-blur-sm dark:border-zinc-700 dark:bg-zinc-950/93 dark:shadow-black/53'

const inputClass =
  'mt-2 w-full min-h-11 rounded-xl border border-zinc-300 bg-white px-3 py-2 text-sm text-zinc-950 shadow-inner outline-none ring-offset-2 placeholder:text-zinc-400 transition-[border-color,box-shadow] focus:border-violet-500 focus:ring-2 focus:ring-violet-400/52 dark:border-zinc-600 dark:bg-zinc-900 dark:text-zinc-50 dark:ring-offset-zinc-950 dark:placeholder:text-zinc-600 dark:focus:border-violet-400 dark:focus:ring-violet-600/53'

const labelClass =
  'block font-medium text-sm text-zinc-900 dark:text-zinc-50'

export function ToggleSwitch({
  checked,
  onChange,
  id,
  labelId,
  describedBy,
  disabled,
}: {
  checked: boolean
  onChange: (v: boolean) => void
  id: string
  labelId: string
  describedBy?: string
  disabled?: boolean
}) {
  return (
    <button
      id={id}
      type="button"
      role="switch"
      aria-checked={checked}
      aria-labelledby={labelId}
      aria-describedby={describedBy}
      disabled={disabled}
      onClick={() => onChange(!checked)}
      className={cn(
        'relative h-8 w-[3.75rem] shrink-0 rounded-full transition-[background-color] motion-safe:duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-500 focus-visible:ring-offset-2 focus-visible:ring-offset-white motion-reduce:transition-none disabled:opacity-55 dark:focus-visible:ring-offset-zinc-950',
        checked ? 'bg-violet-600 dark:bg-violet-500' : 'bg-zinc-300 dark:bg-zinc-600',
      )}
    >
      <span className="sr-only">{checked ? 'On' : 'Off'}</span>
      <span
        aria-hidden
        className={cn(
          'pointer-events-none absolute top-1 left-1 h-6 w-6 rounded-full bg-white shadow-md shadow-zinc-900/45 motion-safe:transition-transform motion-safe:duration-200 motion-reduce:transition-none dark:bg-zinc-50',
          checked ? 'motion-safe:translate-x-[calc(3.75rem-2.25rem)]' : '',
        )}
      />
    </button>
  )
}

const DEFAULT_PROFILE: ProfileFormValues = {
  displayName: 'Alex Rivera',
  username: 'alex rivera',
  email: 'alex@example.org',
  timezone: 'america_la',
  bio: '',
}

const DEFAULT_NOTIF: NotificationFormValues = {
  emailProductUpdates: true,
  emailWeeklyDigest: false,
  pushMentions: true,
  pushProjectActivity: true,
  quietHoursEnabled: false,
}

const DEFAULT_PRIVACY: PrivacyFormValues = {
  profileVisibility: 'team_only',
  showEmail: false,
  allowTeamInvites: true,
  analyticsCookies: true,
}

const DEFAULT_APPEARANCE: AppearanceFormValues = {
  themePreference: 'system',
  sidebarDensity: 'comfortable',
  reduceMotionPref: false,
  dateFormat: 'locale',
}

const savePrimaryCls =
  'inline-flex min-h-11 shrink-0 items-center justify-center rounded-xl bg-violet-600 px-6 font-semibold text-sm text-white shadow-md hover:bg-violet-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-500 focus-visible:ring-offset-2 dark:bg-violet-500 dark:focus-visible:ring-offset-zinc-950'

function SaveRow({ children }: { children: ReactNode }) {
  return (
    <div className="flex flex-col-reverse items-stretch gap-4 border-zinc-200 border-t pt-7 sm:flex-row sm:items-center sm:justify-between dark:border-zinc-800">{children}</div>
  )
}

function SwitchRow({
  labelId,
  toggleId,
  hintId,
  title,
  description,
  checked,
  onChange,
}: {
  labelId: string
  toggleId: string
  hintId: string
  title: string
  description: string
  checked: boolean
  onChange: (v: boolean) => void
}) {
  return (
    <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between sm:gap-8">
      <div className="min-w-0 flex-1">
        <p id={labelId} className={labelClass}>
          {title}
        </p>
        {description ? (
          <p id={hintId} className="mt-2 text-sm text-zinc-600 dark:text-zinc-400">
            {description}
          </p>
        ) : (
          <span id={hintId} className="sr-only">
            Toggle this setting off or on
          </span>
        )}
      </div>
      <ToggleSwitch id={toggleId} labelId={labelId} describedBy={hintId} checked={checked} onChange={onChange} />
    </div>
  )
}

function TabButton({
  tabId,
  panelId,
  refCallback,
  active,
  onSelect,
  children,
}: {
  tabId: string
  panelId: string
  refCallback: (el: HTMLButtonElement | null) => void
  active: boolean
  onSelect: () => void
  children: ReactNode
}) {
  return (
    <button
      ref={refCallback}
      id={tabId}
      type="button"
      role="tab"
      aria-selected={active}
      aria-controls={panelId}
      tabIndex={active ? 0 : -1}
      onClick={onSelect}
      className={cn(
        'min-h-11 min-w-[max-content] whitespace-nowrap rounded-xl px-4 py-2 font-medium text-sm transition-colors motion-safe:duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-500 focus-visible:ring-offset-2 focus-visible:ring-offset-zinc-100 dark:focus-visible:ring-offset-zinc-900',
        active
          ? 'bg-violet-600 text-white shadow-md shadow-zinc-900/24 dark:bg-violet-500 dark:shadow-black/62'
          : 'text-zinc-600 hover:bg-zinc-100 hover:text-zinc-950 dark:text-zinc-400 dark:hover:bg-zinc-900 dark:hover:text-zinc-100',
      )}
    >
      {children}
    </button>
  )
}

export function SettingsPanel({
  defaultProfile,
  defaultNotifications,
  defaultPrivacy,
  defaultAppearance,
  onSaveProfile,
  onSaveNotifications,
  onSavePrivacy,
  onSaveAppearance,
  className,
}: SettingsPanelProps) {
  const baseId = useId().replace(/:/g, '')
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([])

  const [tab, setTab] = useState<SettingsTabKey>('profile')
  const [profile, setProfile] = useState<ProfileFormValues>(() => ({
    ...DEFAULT_PROFILE,
    ...defaultProfile,
  }))
  const [notifications, setNotifications] = useState<NotificationFormValues>(() => ({
    ...DEFAULT_NOTIF,
    ...defaultNotifications,
  }))
  const [privacy, setPrivacy] = useState<PrivacyFormValues>(() => ({
    ...DEFAULT_PRIVACY,
    ...defaultPrivacy,
  }))
  const [appearance, setAppearance] = useState<AppearanceFormValues>(() => ({
    ...DEFAULT_APPEARANCE,
    ...defaultAppearance,
  }))

  const [announcement, setAnnouncement] = useState('')

  useEffect(() => {
    if (!announcement) return
    const tid = window.setTimeout(() => setAnnouncement(''), 4500)
    return (): void => window.clearTimeout(tid)
  }, [announcement])

  const activeIndex = useMemo(() => TAB_KEYS.indexOf(tab), [tab])

  const selectIndex = useCallback((i: number): void => {
    const idx = Math.max(0, Math.min(TAB_KEYS.length - 1, i))
    setTab(TAB_KEYS[idx])
    queueMicrotask(() => tabRefs.current[idx]?.focus())
  }, [])

  function onTabsKey(ev: KeyboardEvent<HTMLDivElement>): void {
    if (ev.key === 'ArrowRight' || ev.key === 'ArrowLeft') {
      ev.preventDefault()
      const delta = ev.key === 'ArrowRight' ? 1 : -1
      const next = (activeIndex + delta + TAB_KEYS.length) % TAB_KEYS.length
      selectIndex(next)
    }
    if (ev.key === 'Home') {
      ev.preventDefault()
      selectIndex(0)
    }
    if (ev.key === 'End') {
      ev.preventDefault()
      selectIndex(TAB_KEYS.length - 1)
    }
  }

  const tabLabel = (key: SettingsTabKey): string => {
    if (key === 'profile') return 'Profile'
    if (key === 'notifications') return 'Notifications'
    if (key === 'privacy') return 'Privacy'
    return 'Appearance'
  }

  const tabBtnId = (key: SettingsTabKey): string => `${baseId}-tab-${key}`
  const tabPanelId = (key: SettingsTabKey): string => `${baseId}-panel-${key}`

  function handleProfileSubmit(e: FormEvent<HTMLFormElement>): void {
    e.preventDefault()
    onSaveProfile?.(profile)
    setAnnouncement('Profile preferences saved.')
  }

  function handleNotifSubmit(e: FormEvent<HTMLFormElement>): void {
    e.preventDefault()
    onSaveNotifications?.(notifications)
    setAnnouncement('Notification preferences saved.')
  }

  function handlePrivacySubmit(e: FormEvent<HTMLFormElement>): void {
    e.preventDefault()
    onSavePrivacy?.(privacy)
    setAnnouncement('Privacy preferences saved.')
  }

  function handleAppearanceSubmit(e: FormEvent<HTMLFormElement>): void {
    e.preventDefault()
    onSaveAppearance?.(appearance)
    setAnnouncement('Appearance preferences saved.')
  }

  return (
    <div className={cn(card, className)}>
      <div className="border-zinc-200 border-b pb-5 dark:border-zinc-700">
        <h2 id={`${baseId}-heading`} className="font-semibold text-xl text-zinc-900 tracking-tight dark:text-zinc-50">
          Settings
        </h2>
        <p className="mt-2 text-sm text-zinc-600 dark:text-zinc-400">
          Tabs use arrow keys · each section has its own form and Save.
        </p>
      </div>

      <div
        role="tablist"
        aria-label="Settings categories"
        aria-orientation="horizontal"
        className="-mx-1 mt-5 flex gap-2 overflow-x-auto pb-1 sm:flex-wrap xl:justify-start"
        onKeyDown={onTabsKey}
      >
        {TAB_KEYS.map((key, idx) => (
          <TabButton
            key={key}
            tabId={tabBtnId(key)}
            panelId={tabPanelId(key)}
            active={tab === key}
            onSelect={() => selectIndex(idx)}
            refCallback={(el): void => {
              tabRefs.current[idx] = el
            }}
          >
            {tabLabel(key)}
          </TabButton>
        ))}
      </div>

      <div className="mt-8 space-y-6">
        <p
          role="status"
          aria-live="polite"
          aria-atomic="true"
          className={cn('min-h-6 text-sm', announcement ? 'font-medium text-emerald-700 dark:text-emerald-400' : 'text-zinc-600 dark:text-zinc-500')}
        >
          {announcement || ''}
        </p>
        {tab === 'profile' ? (
          <div role="tabpanel" id={tabPanelId('profile')} aria-labelledby={tabBtnId('profile')} tabIndex={0}>
            <form id={`${baseId}-form-profile`} onSubmit={handleProfileSubmit} className="space-y-7">
              <fieldset className="min-w-0 space-y-4 border-none p-0">
                <legend className="sr-only">Profile settings</legend>
                <div>
                  <label htmlFor={`${baseId}-name`} className={labelClass}>
                    Display name
                  </label>
                  <input
                    id={`${baseId}-name`}
                    name="displayName"
                    type="text"
                    autoComplete="name"
                    className={inputClass}
                    value={profile.displayName}
                    onChange={(e) => setProfile((v) => ({ ...v, displayName: e.target.value }))}
                  />
                </div>
                <div>
                  <label htmlFor={`${baseId}-username`} className={labelClass}>
                    Username <span className="font-normal text-zinc-500 dark:text-zinc-400">(visible to collaborators)</span>
                  </label>
                  <input
                    id={`${baseId}-username`}
                    name="username"
                    type="text"
                    autoComplete="username"
                    spellCheck={false}
                    className={inputClass}
                    value={profile.username}
                    onChange={(e) => setProfile((v) => ({ ...v, username: e.target.value }))}
                  />
                </div>
                <div>
                  <label htmlFor={`${baseId}-email`} className={labelClass}>
                    Primary email
                  </label>
                  <input
                    id={`${baseId}-email`}
                    name="email"
                    type="email"
                    autoComplete="email"
                    className={inputClass}
                    value={profile.email}
                    onChange={(e) => setProfile((v) => ({ ...v, email: e.target.value }))}
                  />
                </div>
                <div>
                  <label htmlFor={`${baseId}-timezone`} className={labelClass}>
                    Time zone
                  </label>
                  <select
                    id={`${baseId}-timezone`}
                    name="timezone"
                    className={inputClass}
                    value={profile.timezone}
                    onChange={(e) => setProfile((v) => ({ ...v, timezone: e.target.value }))}
                  >
                    <option value="america_ny">Eastern · New York</option>
                    <option value="america_chi">Central · Chicago</option>
                    <option value="america_la">Pacific · Los Angeles</option>
                    <option value="europe_lon">London</option>
                    <option value="asia_tky">Tokyo</option>
                  </select>
                </div>
                <div>
                  <label htmlFor={`${baseId}-bio`} className={labelClass}>
                    Short bio <span className="font-normal text-zinc-500 dark:text-zinc-400">(optional)</span>
                  </label>
                  <textarea
                    id={`${baseId}-bio`}
                    name="bio"
                    rows={4}
                    className={`${inputClass} min-h-[7.5rem] resize-y`}
                    value={profile.bio}
                    onChange={(e) => setProfile((v) => ({ ...v, bio: e.target.value }))}
                  />
                  <p className="mt-2 text-xs text-zinc-500 dark:text-zinc-500">Max about 280 characters when saved on the wire.</p>
                </div>
              </fieldset>
              <SaveRow>
                <span className="min-w-[1ch] text-sm opacity-90 dark:opacity-100" aria-hidden />
                <button type="submit" className={savePrimaryCls}>
                  Save profile
                </button>
              </SaveRow>
            </form>
          </div>
        ) : null}

        {tab === 'notifications' ? (
          <div role="tabpanel" id={tabPanelId('notifications')} aria-labelledby={tabBtnId('notifications')} tabIndex={0}>
            <form id={`${baseId}-form-notif`} onSubmit={handleNotifSubmit} className="space-y-6">
              <fieldset className="min-w-0 space-y-8 border-none p-0">
                <legend className="sr-only">Notification preferences</legend>
                <SwitchRow
                  labelId={`${baseId}-pu-l`}
                  toggleId={`${baseId}-pu`}
                  hintId={`${baseId}-pu-h`}
                  title="Email · product announcements"
                  description="Release highlights, webinars, roadmap posts."
                  checked={notifications.emailProductUpdates}
                  onChange={(checked) => setNotifications((v) => ({ ...v, emailProductUpdates: checked }))}
                />
                <SwitchRow
                  labelId={`${baseId}-wd-l`}
                  toggleId={`${baseId}-wd`}
                  hintId={`${baseId}-wd-h`}
                  title="Email · weekly digest"
                  description="A Sunday summary across every board you joined."
                  checked={notifications.emailWeeklyDigest}
                  onChange={(checked) => setNotifications((v) => ({ ...v, emailWeeklyDigest: checked }))}
                />
                <SwitchRow
                  labelId={`${baseId}-pm-l`}
                  toggleId={`${baseId}-pm`}
                  hintId={`${baseId}-pm-h`}
                  title="Push · mentions"
                  description="Immediately when someone @s you inside a workspace."
                  checked={notifications.pushMentions}
                  onChange={(checked) => setNotifications((v) => ({ ...v, pushMentions: checked }))}
                />
                <SwitchRow
                  labelId={`${baseId}-pa-l`}
                  toggleId={`${baseId}-pa`}
                  hintId={`${baseId}-pa-h`}
                  title="Push · project checks"
                  description="When issues move lanes or watchers change."
                  checked={notifications.pushProjectActivity}
                  onChange={(checked) => setNotifications((v) => ({ ...v, pushProjectActivity: checked }))}
                />
                <SwitchRow
                  labelId={`${baseId}-qh-l`}
                  toggleId={`${baseId}-qh`}
                  hintId={`${baseId}-qh-h`}
                  title="Quiet hours"
                  description="Silence banners between 21:00 and 07:30 local workspace time."
                  checked={notifications.quietHoursEnabled}
                  onChange={(checked) => setNotifications((v) => ({ ...v, quietHoursEnabled: checked }))}
                />
              </fieldset>
              <SaveRow>
                <span className="min-w-[1ch] text-sm opacity-90 dark:opacity-100" aria-hidden />
                <button type="submit" className={savePrimaryCls}>
                  Save notifications
                </button>
              </SaveRow>
            </form>
          </div>
        ) : null}

        {tab === 'privacy' ? (
          <div role="tabpanel" id={tabPanelId('privacy')} aria-labelledby={tabBtnId('privacy')} tabIndex={0}>
            <form id={`${baseId}-form-privacy`} onSubmit={handlePrivacySubmit} className="space-y-8">
              <fieldset className="min-w-0 space-y-4 border-none p-0">
                <legend className="sr-only">Privacy preferences</legend>
                <div>
                  <label htmlFor={`${baseId}-visibility`} className={labelClass}>
                    Profile visibility to non-members
                  </label>
                  <select
                    id={`${baseId}-visibility`}
                    name="profileVisibility"
                    className={inputClass}
                    value={privacy.profileVisibility}
                    onChange={(e) =>
                      setPrivacy((v) => ({
                        ...v,
                        profileVisibility: e.target.value as PrivacyFormValues['profileVisibility'],
                      }))
                    }
                  >
                    <option value="public">Public directory</option>
                    <option value="team_only">Only people in my workspaces</option>
                    <option value="private">Private — admins only</option>
                  </select>
                  <p className="mt-2 text-sm text-zinc-500 dark:text-zinc-500">Controls roster cards shipped to external auditors.</p>
                </div>
                <SwitchRow
                  labelId={`${baseId}-se-l`}
                  toggleId={`${baseId}-se`}
                  hintId={`${baseId}-se-h`}
                  title="Show email address on hover cards"
                  description="Masked by default unless you approve the workspace."
                  checked={privacy.showEmail}
                  onChange={(checked) => setPrivacy((v) => ({ ...v, showEmail: checked }))}
                />
                <SwitchRow
                  labelId={`${baseId}-ti-l`}
                  toggleId={`${baseId}-ti`}
                  hintId={`${baseId}-ti-h`}
                  title="Invite requests from teammate suggestions"
                  description=""
                  checked={privacy.allowTeamInvites}
                  onChange={(checked) => setPrivacy((v) => ({ ...v, allowTeamInvites: checked }))}
                />
                <SwitchRow
                  labelId={`${baseId}-ac-l`}
                  toggleId={`${baseId}-ac`}
                  hintId={`${baseId}-ac-h`}
                  title="Opt into usage analytics cookies"
                  description=""
                  checked={privacy.analyticsCookies}
                  onChange={(checked) => setPrivacy((v) => ({ ...v, analyticsCookies: checked }))}
                />
              </fieldset>
              <SaveRow>
                <span className="min-w-[1ch] text-sm opacity-90 dark:opacity-100" aria-hidden />
                <button type="submit" className={savePrimaryCls}>
                  Save privacy
                </button>
              </SaveRow>
            </form>
          </div>
        ) : null}

        {tab === 'appearance' ? (
          <div role="tabpanel" id={tabPanelId('appearance')} aria-labelledby={tabBtnId('appearance')} tabIndex={0}>
            <form id={`${baseId}-form-appearance`} onSubmit={handleAppearanceSubmit} className="space-y-8">
              <fieldset className="min-w-0 space-y-4 border-none p-0">
                <legend className="sr-only">Appearance preferences</legend>
                <div>
                  <label htmlFor={`${baseId}-theme`} className={labelClass}>
                    Color theme preference
                  </label>
                  <select
                    id={`${baseId}-theme`}
                    name="theme"
                    className={inputClass}
                    value={appearance.themePreference}
                    onChange={(e) =>
                      setAppearance((v) => ({
                        ...v,
                        themePreference: e.target.value as AppearanceFormValues['themePreference'],
                      }))
                    }
                  >
                    <option value="system">Follow system</option>
                    <option value="light">Always light</option>
                    <option value="dark">Always dark</option>
                  </select>
                  <p className="mt-2 text-sm text-zinc-500 dark:text-zinc-400">
                    Selecting light or dark is kept for integrations; Tailwind demos still honour OS theme until wired to a toggle.
                  </p>
                </div>
                <div>
                  <label htmlFor={`${baseId}-density`} className={labelClass}>
                    Sidebar spacing
                  </label>
                  <select
                    id={`${baseId}-density`}
                    name="density"
                    className={inputClass}
                    value={appearance.sidebarDensity}
                    onChange={(e) =>
                      setAppearance((v) => ({
                        ...v,
                        sidebarDensity: e.target.value as AppearanceFormValues['sidebarDensity'],
                      }))
                    }
                  >
                    <option value="comfortable">Comfortable</option>
                    <option value="compact">Compact</option>
                  </select>
                </div>
                <div>
                  <label htmlFor={`${baseId}-datefmt`} className={labelClass}>
                    Date notation
                  </label>
                  <select
                    id={`${baseId}-datefmt`}
                    name="dateFormat"
                    className={inputClass}
                    value={appearance.dateFormat}
                    onChange={(e) =>
                      setAppearance((v) => ({
                        ...v,
                        dateFormat: e.target.value as AppearanceFormValues['dateFormat'],
                      }))
                    }
                  >
                    <option value="locale">Browser locale defaults</option>
                    <option value="iso">ISO yyyy-mm-dd everywhere</option>
                    <option value="us">US mm/dd display</option>
                  </select>
                </div>
                <SwitchRow
                  labelId={`${baseId}-rm-l`}
                  toggleId={`${baseId}-rm`}
                  hintId={`${baseId}-rm-h`}
                  title="Prefer reduced motion"
                  description="Matches prefers-reduced-motion when available and dampens onboarding tours."
                  checked={appearance.reduceMotionPref}
                  onChange={(checked) => setAppearance((v) => ({ ...v, reduceMotionPref: checked }))}
                />
              </fieldset>
              <SaveRow>
                <span className="min-w-[1ch] text-sm opacity-90 dark:opacity-100" aria-hidden />
                <button type="submit" className={savePrimaryCls}>
                  Save appearance
                </button>
              </SaveRow>
            </form>
          </div>
        ) : null}
      </div>
    </div>
  )
}
