import { useEffect, useId, useRef, useState, type FormEvent } from 'react'

export type FeedAuthor = {
  id: string
  name: string
  handle: string
  avatarUrl?: string
}

export type FeedComment = {
  id: string
  author: FeedAuthor
  body: string
  timeLabel: string
}

export type FeedPost = {
  id: string
  author: FeedAuthor
  timeLabel: string
  body: string
  imageUrls?: string[]
  likes: number
  liked: boolean
  comments: FeedComment[]
}

export type SocialFeedProps = {
  currentUser: FeedAuthor
  posts: FeedPost[]
  onLikeToggle: (postId: string) => void
  onAddComment: (postId: string, body: string) => void
  onCreatePost: (body: string, imageUrls: string[]) => void
  onShare?: (postId: string) => void
  /** Wired for infinite scroll — attach your fetch + cursor pagination. */
  onLoadMore?: () => void | Promise<void>
  isLoadingMore?: boolean
  hasMore?: boolean
  className?: string
}

function cn(...parts: Array<string | false | undefined>): string {
  return parts.filter(Boolean).join(' ')
}

function initials(name: string): string {
  const p = name.trim().split(/\s+/).filter(Boolean)
  if (!p.length) return '?'
  if (p.length === 1) return p[0].slice(0, 2).toUpperCase()
  return `${p[0][0]}${p[p.length - 1][0]}`.toUpperCase()
}

function Avatar({ author, size = 'md' }: { author: FeedAuthor; size?: 'sm' | 'md' | 'lg' }) {
  const dim = size === 'lg' ? 48 : size === 'md' ? 44 : 32
  const cls = size === 'lg' ? 'size-12 text-sm' : size === 'md' ? 'size-11 text-xs' : 'size-8 text-[10px]'
  if (author.avatarUrl) {
    return (
      <img
        src={author.avatarUrl}
        alt=""
        width={dim}
        height={dim}
        className={cn('shrink-0 rounded-full border border-zinc-200/90 object-cover dark:border-zinc-700', cls)}
      />
    )
  }
  return (
    <span
      className={cn(
        'flex shrink-0 items-center justify-center rounded-full border border-zinc-200 bg-gradient-to-br from-sky-500 to-indigo-600 font-semibold text-white dark:border-zinc-600',
        cls,
      )}
      aria-hidden
    >
      {initials(author.name)}
    </span>
  )
}

function PostComposer({
  user,
  onSubmit,
}: {
  user: FeedAuthor
  onSubmit: (body: string, imageUrls: string[]) => void
}) {
  const formId = useId()
  const [body, setBody] = useState('')
  const [imagesRaw, setImagesRaw] = useState('')

  function submit(e: FormEvent): void {
    e.preventDefault()
    const trimmed = body.trim()
    if (!trimmed) return
    const urls = imagesRaw
      .split(/[\n,]+/)
      .map((s) => s.trim())
      .filter(Boolean)
    onSubmit(trimmed, urls)
    setBody('')
    setImagesRaw('')
  }

  return (
    <section
      aria-labelledby={`${formId}-composer-title`}
      className="rounded-3xl border border-zinc-200/90 bg-white p-5 shadow-sm dark:border-zinc-800 dark:bg-zinc-900/90"
    >
      <h2 id={`${formId}-composer-title`} className="sr-only">
        Create post
      </h2>
      <form onSubmit={submit} className="flex gap-4">
        <Avatar author={user} size="md" />
        <div className="min-w-0 flex-1 space-y-4">
          <label htmlFor={`${formId}-body`} className="sr-only">
            Post content
          </label>
          <textarea
            id={`${formId}-body`}
            value={body}
            onChange={(e) => setBody(e.target.value)}
            rows={3}
            placeholder="What's happening?"
            className="w-full resize-y rounded-2xl border border-zinc-200 bg-zinc-50/80 px-4 py-3 text-[15px] text-zinc-900 leading-relaxed outline-none ring-sky-500/30 transition-shadow placeholder:text-zinc-400 focus:border-sky-400 focus:bg-white focus:ring-4 dark:border-zinc-700 dark:bg-zinc-950/80 dark:text-zinc-50 dark:placeholder:text-zinc-500 dark:focus:border-sky-500/60 dark:focus:bg-zinc-950"
          />
          <div>
            <label htmlFor={`${formId}-imgs`} className="block font-medium text-xs text-zinc-500 uppercase tracking-wide dark:text-zinc-400">
              Image URLs (optional, comma or newline separated)
            </label>
            <input
              id={`${formId}-imgs`}
              type="text"
              value={imagesRaw}
              onChange={(e) => setImagesRaw(e.target.value)}
              placeholder="https://…"
              className="mt-1.5 w-full rounded-xl border border-zinc-200 bg-white px-3 py-2 text-sm text-zinc-900 outline-none ring-sky-500/25 focus:border-sky-400 focus:ring-4 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-100"
            />
          </div>
          <div className="flex flex-wrap items-center justify-between gap-3 border-zinc-100 border-t pt-4 dark:border-zinc-800">
            <p className="text-xs text-zinc-500 dark:text-zinc-500">Posts appear in the feed below · demo only</p>
            <button
              type="submit"
              disabled={!body.trim()}
              className="inline-flex min-h-10 items-center justify-center rounded-full bg-gradient-to-r from-sky-600 to-indigo-600 px-6 font-semibold text-sm text-white shadow-md shadow-sky-900/15 transition-[transform,opacity] hover:from-sky-500 hover:to-indigo-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-45 dark:shadow-black/40 dark:focus-visible:ring-offset-zinc-950"
            >
              Post
            </button>
          </div>
        </div>
      </form>
    </section>
  )
}

function PostMedia({ urls }: { urls: string[] }) {
  if (urls.length === 0) return null
  if (urls.length === 1) {
    return (
      <div className="mt-4 overflow-hidden rounded-2xl border border-zinc-200/90 dark:border-zinc-700">
        <img src={urls[0]} alt="" className="max-h-80 w-full object-cover" loading="lazy" />
      </div>
    )
  }
  return (
    <div className="mt-4 grid grid-cols-2 gap-1 overflow-hidden rounded-2xl border border-zinc-200/90 dark:border-zinc-700">
      {urls.slice(0, 4).map((url, i) => (
        <div key={`${url}-${i}`} className="relative aspect-[4/3] min-h-0">
          <img src={url} alt="" className="absolute inset-0 size-full object-cover" loading="lazy" />
          {urls.length > 4 && i === 3 ? (
            <div className="absolute inset-0 flex items-center justify-center bg-zinc-950/65 font-semibold text-2xl text-white backdrop-blur-[2px]">
              +{urls.length - 4}
            </div>
          ) : null}
        </div>
      ))}
    </div>
  )
}

function SocialPostCard({
  post,
  onLikeToggle,
  onAddComment,
  onShare,
}: {
  post: FeedPost
  onLikeToggle: () => void
  onAddComment: (body: string) => void
  onShare?: () => void
}) {
  const [threadOpen, setThreadOpen] = useState(true)
  const [draft, setDraft] = useState('')
  const cid = useId().replace(/:/g, '')

  function submitComment(e: FormEvent): void {
    e.preventDefault()
    const t = draft.trim()
    if (!t) return
    onAddComment(t)
    setDraft('')
  }

  return (
    <article
      className="rounded-3xl border border-zinc-200/90 bg-white p-5 shadow-sm dark:border-zinc-800 dark:bg-zinc-900/90"
      aria-labelledby={`${cid}-post-title`}
    >
      <header className="flex gap-3">
        <Avatar author={post.author} size="md" />
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-baseline gap-x-2 gap-y-0">
            <h3 id={`${cid}-post-title`} className="truncate font-bold text-zinc-900 dark:text-zinc-50">
              {post.author.name}
            </h3>
            <span className="truncate text-sm text-zinc-500 dark:text-zinc-400">@{post.author.handle}</span>
            <span className="text-sm text-zinc-400 tabular-nums dark:text-zinc-500">· {post.timeLabel}</span>
          </div>
          <p className="mt-3 whitespace-pre-wrap text-[15px] text-zinc-800 leading-relaxed dark:text-zinc-200">{post.body}</p>
          <PostMedia urls={post.imageUrls ?? []} />
        </div>
      </header>

      <div className="mt-4 flex flex-wrap items-center gap-1 border-zinc-100 border-t pt-3 dark:border-zinc-800">
        <button
          type="button"
          onClick={onLikeToggle}
          className={cn(
            'inline-flex min-h-10 items-center gap-2 rounded-full px-3 py-2 font-medium text-sm transition-colors',
            post.liked
              ? 'text-rose-600 hover:bg-rose-50 dark:text-rose-400 dark:hover:bg-rose-950/40'
              : 'text-zinc-600 hover:bg-zinc-100 dark:text-zinc-400 dark:hover:bg-zinc-800',
          )}
          aria-pressed={post.liked}
          aria-label={post.liked ? 'Unlike' : 'Like'}
        >
          <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill={post.liked ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth={1.75} className="size-5" aria-hidden>
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M21 8.25c0-2.485-2.099-4.5-4.688-4.5-1.935 0-3.597 1.126-4.312 2.733-.715-1.607-2.377-2.733-4.313-2.733C5.1 3.75 3 5.765 3 8.25c0 7.22 9 12 9 12s9-4.78 9-12Z"
            />
          </svg>
          <span className="tabular-nums">{post.likes}</span>
        </button>

        <button
          type="button"
          onClick={() => setThreadOpen((v) => !v)}
          className="inline-flex min-h-10 items-center gap-2 rounded-full px-3 py-2 font-medium text-sm text-zinc-600 transition-colors hover:bg-zinc-100 dark:text-zinc-400 dark:hover:bg-zinc-800"
          aria-expanded={threadOpen}
          aria-controls={`${cid}-thread`}
        >
          <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.75} className="size-5" aria-hidden>
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M12 20.25c4.97 0 9-3.694 9-8.25s-4.03-8.25-9-8.25S3 7.444 3 12c0 2.104.859 4.023 2.273 5.488M3 3v6h6"
            />
          </svg>
          <span className="tabular-nums">{post.comments.length}</span>
        </button>

        <button
          type="button"
          onClick={onShare}
          disabled={!onShare}
          className={cn(
            'inline-flex min-h-10 items-center gap-2 rounded-full px-3 py-2 font-medium text-sm transition-colors',
            onShare
              ? 'text-zinc-600 hover:bg-zinc-100 dark:text-zinc-400 dark:hover:bg-zinc-800'
              : 'cursor-not-allowed text-zinc-400 opacity-50 dark:text-zinc-600',
          )}
          aria-label="Share post"
        >
          <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.75} className="size-5" aria-hidden>
            <path strokeLinecap="round" strokeLinejoin="round" d="M7.217 10.907a2.25 2.25 0 1 0 .106 3.554m6.444-6.318a2.25 2.25 0 1 0-.106 3.554M17.596 14.253l-5.37 3.11m0 0a2.25 2.25 0 1 0 2.121-3.99m-2.121 3.99L6.404 9.143m0 0a2.25 2.25 0 1 0-2.121 3.99M6.404 9.143l5.37-3.11" />
          </svg>
          Share
        </button>
      </div>

      <div id={`${cid}-thread`} className={cn(!threadOpen && 'hidden')}>
        <section aria-label="Comments" className="mt-4 rounded-2xl bg-zinc-50/90 p-4 dark:bg-zinc-950/50">
          <h4 className="font-semibold text-sm text-zinc-800 dark:text-zinc-200">Thread</h4>
          <ul className="mt-3 space-y-4">
            {post.comments.map((c) => (
              <li key={c.id} className="flex gap-3">
                <Avatar author={c.author} size="sm" />
                <div className="min-w-0 flex-1 rounded-2xl bg-white px-3 py-2 shadow-sm dark:bg-zinc-900">
                  <p className="text-xs text-zinc-500 dark:text-zinc-400">
                    <span className="font-semibold text-zinc-800 dark:text-zinc-200">{c.author.name}</span> · {c.timeLabel}
                  </p>
                  <p className="mt-1 text-sm text-zinc-800 leading-snug dark:text-zinc-200">{c.body}</p>
                </div>
              </li>
            ))}
          </ul>

          <form onSubmit={submitComment} className="mt-4 flex gap-2 border-zinc-200/80 border-t pt-4 dark:border-zinc-800">
            <label htmlFor={`${cid}-reply`} className="sr-only">
              Add comment
            </label>
            <input
              id={`${cid}-reply`}
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              placeholder="Write a reply…"
              className="min-h-10 flex-1 rounded-full border border-zinc-200 bg-white px-4 text-sm outline-none ring-sky-500/25 focus:border-sky-400 focus:ring-4 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-100"
            />
            <button
              type="submit"
              disabled={!draft.trim()}
              className="shrink-0 rounded-full bg-zinc-900 px-4 py-2 font-medium text-sm text-white hover:bg-zinc-800 disabled:opacity-40 dark:bg-zinc-100 dark:text-zinc-900 dark:hover:bg-white"
            >
              Reply
            </button>
          </form>
        </section>
      </div>
    </article>
  )
}

function InfiniteScrollSentinel({
  hasMore,
  isLoading,
  onLoadMore,
}: {
  hasMore: boolean
  isLoading: boolean
  onLoadMore?: () => void | Promise<void>
}) {
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!hasMore || !onLoadMore || isLoading) return
    const el = ref.current
    if (!el) return
    const io = new IntersectionObserver(
      (entries) => {
        const hit = entries.some((e) => e.isIntersecting)
        if (hit) void onLoadMore()
      },
      { root: null, rootMargin: '120px', threshold: 0 },
    )
    io.observe(el)
    return (): void => io.disconnect()
  }, [hasMore, isLoading, onLoadMore])

  return (
    <div ref={ref} className="flex flex-col items-center justify-center gap-3 py-10" aria-live="polite">
      {isLoading ? (
        <div className="flex items-center gap-3 text-sm text-zinc-600 dark:text-zinc-400">
          <span
            className="size-5 animate-spin rounded-full border-2 border-zinc-300 border-t-sky-600 dark:border-zinc-600 dark:border-t-sky-400"
            aria-hidden
          />
          Loading more posts…
        </div>
      ) : hasMore ? (
        <p className="text-center text-sm text-zinc-500 dark:text-zinc-500">Scroll to load more · sentinel for infinite scroll</p>
      ) : (
        <p className="rounded-full bg-zinc-100 px-4 py-2 font-medium text-sm text-zinc-600 dark:bg-zinc-800 dark:text-zinc-300">
          You’re all caught up
        </p>
      )}
    </div>
  )
}

export function SocialFeed({
  currentUser,
  posts,
  onLikeToggle,
  onAddComment,
  onCreatePost,
  onShare,
  onLoadMore,
  isLoadingMore = false,
  hasMore = false,
  className,
}: SocialFeedProps) {
  const feedLabelId = useId().replace(/:/g, '')

  return (
    <div className={cn('mx-auto w-full max-w-xl space-y-6', className)}>
      <PostComposer user={currentUser} onSubmit={onCreatePost} />

      <section aria-labelledby={`${feedLabelId}-feed-heading`}>
        <h2 id={`${feedLabelId}-feed-heading`} className="sr-only">
          Feed posts
        </h2>
        <div className="space-y-5">
          {posts.map((post) => (
            <SocialPostCard
              key={post.id}
              post={post}
              onLikeToggle={() => onLikeToggle(post.id)}
              onAddComment={(body) => onAddComment(post.id, body)}
              onShare={onShare ? () => onShare(post.id) : undefined}
            />
          ))}
        </div>
      </section>

      <InfiniteScrollSentinel hasMore={hasMore} isLoading={isLoadingMore} onLoadMore={onLoadMore} />
    </div>
  )
}
