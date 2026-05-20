import { useCallback, useRef, useState } from 'react'

import reactLogo from '../assets/react.svg'
import viteLogo from '../assets/vite.svg'
import { SocialFeed, type FeedAuthor, type FeedPost } from '../components/feed/SocialFeed.tsx'

const CURRENT: FeedAuthor = {
  id: 'me',
  name: 'Jamie Okada',
  handle: 'jamieokada',
  avatarUrl: '/favicon.svg',
}

const ALEX: FeedAuthor = { id: 'u1', name: 'Alex Rivera', handle: 'arivera' }
const MORGAN: FeedAuthor = { id: 'u2', name: 'Morgan Chen', handle: 'mchen', avatarUrl: '/favicon.svg' }

const INITIAL_POSTS: FeedPost[] = [
  {
    id: 'p1',
    author: MORGAN,
    timeLabel: '2h',
    body: 'Shipped the first cut of the feed component — cards, threads, and a composer. Dark mode and motion are tuned for long reading sessions.',
    imageUrls: [viteLogo, reactLogo],
    likes: 42,
    liked: false,
    comments: [
      {
        id: 'c1',
        author: ALEX,
        body: 'Looks crisp. Can we add alt text hints for multi-image posts?',
        timeLabel: '1h',
      },
      {
        id: 'c2',
        author: CURRENT,
        body: 'Yes — next pass will wire optional captions per image.',
        timeLabel: '45m',
      },
    ],
  },
  {
    id: 'p2',
    author: ALEX,
    timeLabel: '5h',
    body: 'Reminder: design critique at 2pm — bring Loom links instead of live Figma to keep us on schedule.',
    imageUrls: [reactLogo],
    likes: 18,
    liked: true,
    comments: [
      {
        id: 'c3',
        author: MORGAN,
        body: 'On it — dropping mine in thread before lunch.',
        timeLabel: '4h',
      },
    ],
  },
  {
    id: 'p3',
    author: CURRENT,
    timeLabel: 'Yesterday',
    body: 'Quiet day of reviews. Grateful for the async summaries in Slack — makes catching up on east/west overlap painless.',
    likes: 7,
    liked: false,
    comments: [],
  },
]

function mockBatch(after: number): FeedPost[] {
  const n = after + 1
  return [
    {
      id: `m-${n}-a`,
      author: ALEX,
      timeLabel: 'Just now',
      body: `Auto-loaded post batch ${n} — replace with your API cursor.`,
      likes: 0,
      liked: false,
      comments: [],
    },
    {
      id: `m-${n}-b`,
      author: MORGAN,
      timeLabel: 'Just now',
      body: 'Infinite scroll sentinel fired. Hook your IntersectionObserver to the same container for production.',
      imageUrls: [viteLogo],
      likes: 3,
      liked: false,
      comments: [
        {
          id: `m-${n}-c`,
          author: CURRENT,
          body: 'Placeholder comment on streamed content.',
          timeLabel: 'Just now',
        },
      ],
    },
  ]
}

export function SocialFeedDemoPage() {
  const [posts, setPosts] = useState<FeedPost[]>(INITIAL_POSTS)
  const [loadingMore, setLoadingMore] = useState(false)
  const [hasMore, setHasMore] = useState(true)
  const loadsRef = useRef(0)
  const loadBusy = useRef(false)

  const onLikeToggle = useCallback((postId: string) => {
    setPosts((prev) =>
      prev.map((p) =>
        p.id === postId
          ? { ...p, liked: !p.liked, likes: p.liked ? p.likes - 1 : p.likes + 1 }
          : p,
      ),
    )
  }, [])

  const onAddComment = useCallback((postId: string, body: string) => {
    const comment = {
      id: `c-${Date.now()}`,
      author: CURRENT,
      body,
      timeLabel: 'Just now',
    }
    setPosts((prev) => prev.map((p) => (p.id === postId ? { ...p, comments: [...p.comments, comment] } : p)))
  }, [])

  const onCreatePost = useCallback((body: string, imageUrls: string[]) => {
    const post: FeedPost = {
      id: `p-${Date.now()}`,
      author: CURRENT,
      timeLabel: 'Just now',
      body,
      imageUrls: imageUrls.length ? imageUrls : undefined,
      likes: 0,
      liked: false,
      comments: [],
    }
    setPosts((prev) => [post, ...prev])
  }, [])

  const onLoadMore = useCallback(async () => {
    if (loadBusy.current || loadsRef.current >= 2) return
    loadBusy.current = true
    setLoadingMore(true)
    try {
      await new Promise((r) => setTimeout(r, 900))
      loadsRef.current += 1
      setPosts((prev) => [...prev, ...mockBatch(loadsRef.current)])
      if (loadsRef.current >= 2) setHasMore(false)
    } finally {
      setLoadingMore(false)
      loadBusy.current = false
    }
  }, [])

  return (
    <>
      <header className="mx-auto max-w-xl pb-8 text-center">
        <p className="font-medium text-sm text-sky-600 uppercase tracking-wide dark:text-sky-400">Component demo</p>
        <h1 className="mt-2 font-semibold text-3xl text-zinc-900 tracking-tight dark:text-zinc-50">Social feed</h1>
        <p className="mt-3 text-pretty text-zinc-600 dark:text-zinc-400">
          Post cards with media grids, like and comment actions, inline threads, a composer, and a bottom sentinel for
          infinite scroll (demo loads two batches then stops).
        </p>
      </header>

      <SocialFeed
        currentUser={CURRENT}
        posts={posts}
        onLikeToggle={onLikeToggle}
        onAddComment={onAddComment}
        onCreatePost={onCreatePost}
        onShare={(id) => {
          void navigator.clipboard?.writeText(`Post ${id} (demo share)`)
        }}
        onLoadMore={onLoadMore}
        isLoadingMore={loadingMore}
        hasMore={hasMore}
      />
    </>
  )
}
