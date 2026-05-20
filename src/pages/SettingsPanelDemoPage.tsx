import { SettingsPanel } from '../components/SettingsPanel.tsx'

export function SettingsPanelDemoPage() {
  return (
    <>
      <header className="mx-auto max-w-3xl pb-8 text-center">
        <p className="font-medium text-sm text-violet-600 uppercase tracking-wide dark:text-violet-400">Component demo</p>
        <h1 className="mt-2 font-semibold text-3xl text-zinc-900 tracking-tight dark:text-zinc-50">Settings panel</h1>
        <p className="mt-3 text-pretty text-zinc-600 dark:text-zinc-400">
          Tabstrip with keyboard arrows, segmented forms, switches, selects, per-tab save, and a shared status region (
          <code className="text-sm">aria-live=&quot;polite&quot;</code>
          ).
        </p>
      </header>

      <SettingsPanel
        className="mx-auto max-w-3xl"
        onSaveProfile={(v) => {
          console.info('Saved profile:', v)
        }}
        onSaveNotifications={(v) => {
          console.info('Saved notifications:', v)
        }}
        onSavePrivacy={(v) => {
          console.info('Saved privacy:', v)
        }}
        onSaveAppearance={(v) => {
          console.info('Saved appearance:', v)
        }}
      />
    </>
  )
}
