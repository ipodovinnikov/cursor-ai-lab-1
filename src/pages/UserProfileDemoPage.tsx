import { useId, useState } from 'react'

import { UserProfile } from '../components/UserProfile.tsx'
import reactLogo from '../assets/react.svg'
import viteLogo from '../assets/vite.svg'

export function UserProfileDemoPage() {
  const [followMorgan, setFollowMorgan] = useState(false)
  const [followCasey, setFollowCasey] = useState(false)

  const s1 = useId()
  const s2 = useId()
  const s3 = useId()
  const s4 = useId()
  const s5 = useId()
  const s6 = useId()

  return (
    <>
      <header className="mx-auto max-w-2xl pb-10 text-center">
        <p className="text-sm font-medium tracking-wide text-violet-600 uppercase dark:text-violet-400">
          Component demo
        </p>
        <h1 className="mt-2 font-semibold text-3xl tracking-tight text-zinc-900 dark:text-zinc-50">
          User profile layouts
        </h1>
        <p className="mt-3 max-w-lg text-pretty text-zinc-600 text-base leading-relaxed dark:text-zinc-400">
          Different people, stats, avatars, and action states as you would compose them across a social feed,
          Discover, or account settings previews.
        </p>
      </header>

      <div className="mx-auto flex max-w-2xl flex-col gap-14">
        <section className="space-y-4" aria-labelledby={s1}>
          <div>
            <h2 id={s1} className="font-semibold text-lg text-zinc-900 dark:text-zinc-100">
              Public profile · follow state you can toggle
            </h2>
            <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">
              Typical visitor view: avatar image, counts, Follow / Following and Message react to clicks.
            </p>
          </div>
          <UserProfile
            displayName="Morgan Chen"
            username="mchen_io"
            bio="Designer and photographer documenting cities after dark · Based in Taipei · Workshops &
              prints DM for details."
            stats={{ posts: 184, followers: 12847, following: 392 }}
            avatarUrl="/favicon.svg"
            avatarAlt="Morgan Chen profile illustration"
            isFollowing={followMorgan}
            onFollowClick={() => setFollowMorgan((v) => !v)}
            onMessage={() => {}}
          />
        </section>

        <section className="space-y-4" aria-labelledby={s2}>
          <div>
            <h2 id={s2} className="font-semibold text-lg text-zinc-900 dark:text-zinc-100">
              Public profile · already following
            </h2>
            <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">
              Follow button switches to neutral “Following”; still shows Message beside it.
            </p>
          </div>
          <UserProfile
            displayName="Jamie Okada"
            username="jamie.okada"
            bio="Synth-pop producer · Touring EU this fall · Tracks on Bandcamp weekly."
            stats={{ posts: 312, followers: 45210, following: 891 }}
            avatarUrl={reactLogo}
            avatarAlt="Jamie Okada avatar"
            isFollowing
            onFollowClick={() => {}}
            onMessage={() => {}}
          />
        </section>

        <section className="space-y-4" aria-labelledby={s3}>
          <div>
            <h2 id={s3} className="font-semibold text-lg text-zinc-900 dark:text-zinc-100">
              Visitor view · alternate avatar and compact stats
            </h2>
            <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">
              Smaller account with a secondary image asset and modest follower numbers.
            </p>
          </div>
          <UserProfile
            displayName="Casey Brooks"
            username="caseyb"
            bio="Marathon hobbyist posting weekly splits and gear notes—nothing official, just miles."
            stats={{ posts: 28, followers: 414, following: 120 }}
            avatarUrl={viteLogo}
            avatarAlt="Casey Brooks avatar"
            isFollowing={followCasey}
            onFollowClick={() => setFollowCasey((v) => !v)}
            onMessage={() => {}}
          />
        </section>

        <section className="space-y-4" aria-labelledby={s4}>
          <div>
            <h2 id={s4} className="font-semibold text-lg text-zinc-900 dark:text-zinc-100">
              No avatar URL · initials and no handle
            </h2>
            <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">
              Gradient initials when there is no image; username omitted for users who skipped a handle.
            </p>
          </div>
          <UserProfile
            displayName="Riley Park"
            bio="Short posts about bread baking and weekend hikes. New here—say hi."
            stats={{ posts: 4, followers: 12, following: 38 }}
            isFollowing={false}
            onFollowClick={() => {}}
            onMessage={() => {}}
          />
        </section>

        <section className="space-y-4" aria-labelledby={s5}>
          <div>
            <h2 id={s5} className="font-semibold text-lg text-zinc-900 dark:text-zinc-100">
              Long bio · high reach
            </h2>
            <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">
              Stress-tests wrapping text and compact number formatting at large follower counts.
            </p>
          </div>
          <UserProfile
            displayName="Dr. Elena Vasquez"
            username="evasquez.labs"
            bio="Climate data lead at Riverside Institute. I write about open datasets, field sensors, and how
              teams ship trustworthy metrics. Talks: OpenScience EU, Data for Good NY. Newsletter every other
              Tuesday—link in site. Replies slow during field season."
            stats={{ posts: 156, followers: 2400000, following: 412 }}
            isFollowing={false}
            onFollowClick={() => {}}
            onMessage={() => {}}
          />
        </section>

        <section className="space-y-4" aria-labelledby={s6}>
          <div>
            <h2 id={s6} className="font-semibold text-lg text-zinc-900 dark:text-zinc-100">
              Signed in as this user · edit only
            </h2>
            <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">
              When the profile matches the session, follow and message are replaced by Edit profile.
            </p>
          </div>
          <UserProfile
            displayName="Alex Rivera"
            username="alex"
            bio="This is how your profile reads when you are signed in—Edit profile opens your settings flow."
            stats={{ posts: 42, followers: 908, following: 210 }}
            isOwnProfile
            onEditProfile={() => {}}
          />
        </section>
      </div>
    </>
  )
}
