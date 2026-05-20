import { useId, useMemo } from 'react'

export type UserProfileStats = {
  followers: number
  following: number
  posts: number
}

export type UserProfileProps = {
  displayName: string
  username?: string
  avatarUrl?: string
  /** Defaults to `Photo of ${displayName}` */
  avatarAlt?: string
  bio: string
  stats: UserProfileStats
  /** Shows Edit profile; hides Follow and Message */
  isOwnProfile?: boolean
  /** Meaningful when viewing someone else's profile */
  isFollowing?: boolean
  /** Invoked when the follow / following button is activated */
  onFollowClick?: () => void
  onMessage?: () => void
  onEditProfile?: () => void
  followDisabled?: boolean
  messageDisabled?: boolean
  editDisabled?: boolean
  className?: string
}

function formatStatCount(value: number): string {
  return new Intl.NumberFormat(undefined, {
    notation: 'compact',
    maximumFractionDigits: 1,
  }).format(value)
}

function initialsFromName(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean)
  if (parts.length === 0) return '?'
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase()
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase()
}

export function UserProfile({
  displayName,
  username,
  avatarUrl,
  avatarAlt,
  bio,
  stats,
  isOwnProfile = false,
  isFollowing = false,
  onFollowClick,
  onMessage,
  onEditProfile,
  followDisabled = false,
  messageDisabled = false,
  editDisabled = false,
  className = '',
}: UserProfileProps) {
  const headingId = useId()
  const bioId = useId()
  const resolvedAvatarAlt = avatarAlt ?? `Portrait of ${displayName}`

  const statItems = useMemo(
    () =>
      [
        { key: 'posts' as const, value: stats.posts, label: 'Posts' },
        { key: 'followers' as const, value: stats.followers, label: 'Followers' },
        { key: 'following' as const, value: stats.following, label: 'Following' },
      ] as const,
    [stats.followers, stats.following, stats.posts],
  )

  return (
    <article
      className={`mx-auto w-full max-w-2xl rounded-2xl border border-zinc-200/90 bg-white p-6 shadow-sm dark:border-zinc-700 dark:bg-zinc-900 ${className}`.trim()}
      aria-labelledby={headingId}
      aria-describedby={bioId}
    >
      <div className="flex flex-col gap-6 sm:flex-row sm:items-start sm:gap-8">
        <div className="flex shrink-0 flex-col items-center sm:items-start">
          {avatarUrl ? (
            <img
              src={avatarUrl}
              alt={resolvedAvatarAlt}
              width={112}
              height={112}
              className="h-28 w-28 rounded-full object-cover ring-2 ring-zinc-100 ring-offset-2 ring-offset-white dark:ring-zinc-800 dark:ring-offset-zinc-900"
              loading="lazy"
              decoding="async"
            />
          ) : (
            <div
              className="flex h-28 w-28 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-violet-500 to-fuchsia-500 text-xl font-semibold tracking-tight text-white ring-2 ring-zinc-100 ring-offset-2 ring-offset-white dark:ring-zinc-800 dark:ring-offset-zinc-900"
              role="img"
              aria-label={resolvedAvatarAlt}
            >
              {initialsFromName(displayName)}
            </div>
          )}
        </div>

        <div className="min-w-0 flex-1 space-y-4">
          <div className="mt-4 text-center sm:mt-0 sm:text-left">
            <h1 id={headingId} className="text-xl font-semibold tracking-tight text-zinc-900 dark:text-zinc-50 sm:text-2xl">
              {displayName}
            </h1>
            {username ? (
              <p className="text-sm text-zinc-500 dark:text-zinc-400">@{username.replace(/^@/, '')}</p>
            ) : null}
          </div>

          <div
            className="flex flex-wrap items-center justify-center gap-2 sm:justify-start"
            role="group"
            aria-label="Profile actions"
          >
            {isOwnProfile ? (
              <button
                type="button"
                onClick={onEditProfile}
                disabled={editDisabled}
                className="inline-flex min-h-11 min-w-[7.5rem] items-center justify-center rounded-full border border-zinc-300 bg-white px-5 text-sm font-medium text-zinc-900 transition hover:bg-zinc-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-500 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 dark:border-zinc-600 dark:bg-zinc-800 dark:text-zinc-100 dark:hover:bg-zinc-700 dark:focus-visible:ring-offset-zinc-900"
              >
                Edit profile
              </button>
            ) : (
              <>
                <button
                  type="button"
                  onClick={onFollowClick}
                  disabled={followDisabled}
                  aria-pressed={isFollowing}
                  className={`inline-flex min-h-11 min-w-[7.5rem] items-center justify-center rounded-full px-5 text-sm font-semibold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-500 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 dark:focus-visible:ring-offset-zinc-900 ${
                    isFollowing
                      ? 'border border-zinc-300 bg-zinc-100 text-zinc-900 hover:bg-zinc-200 dark:border-zinc-600 dark:bg-zinc-800 dark:text-zinc-100 dark:hover:bg-zinc-700'
                      : 'bg-violet-600 text-white hover:bg-violet-700'
                  }`}
                >
                  {isFollowing ? 'Following' : 'Follow'}
                </button>
                <button
                  type="button"
                  onClick={onMessage}
                  disabled={messageDisabled}
                  className="inline-flex min-h-11 min-w-[7.5rem] items-center justify-center rounded-full border border-zinc-300 bg-white px-5 text-sm font-medium text-zinc-900 transition hover:bg-zinc-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-500 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 dark:border-zinc-600 dark:bg-zinc-800 dark:text-zinc-100 dark:hover:bg-zinc-700 dark:focus-visible:ring-offset-zinc-900"
                >
                  Message
                </button>
              </>
            )}
          </div>

          <section aria-label="Profile statistics">
            <ul className="flex flex-wrap items-center justify-center gap-x-8 gap-y-3 sm:justify-start" role="list">
              {statItems.map(({ key, value, label }) => (
                <li key={key} className="text-center sm:text-left">
                  <span className="block text-lg font-semibold tabular-nums text-zinc-900 dark:text-zinc-50">
                    {formatStatCount(value)}
                  </span>
                  <span className="text-sm text-zinc-500 dark:text-zinc-400">{label}</span>
                </li>
              ))}
            </ul>
          </section>

          <p id={bioId} className="text-pretty text-center text-sm leading-relaxed text-zinc-600 dark:text-zinc-300 sm:text-left">
            {bio}
          </p>
        </div>
      </div>
    </article>
  )
}
