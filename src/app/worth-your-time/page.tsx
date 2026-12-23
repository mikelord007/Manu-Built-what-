import Link from 'next/link'
import type { Metadata } from 'next'
import { getAllLikes } from '@/lib/likes'
import LikesFilter from '@/components/LikesFilter'
import { buildMetadata } from '@/lib/seo'

export const metadata: Metadata = buildMetadata({
  title: 'Worth Your Time',
  description: 'Writings, videos, and podcasts Manu recommends.',
  path: '/worth-your-time',
})

export default function WorthYourTimePage() {
  const items = getAllLikes()

  return (
    <main className="min-h-screen flex flex-col items-center">
      <div className="w-full max-w-5xl px-4 sm:px-6 pt-16 pb-24">
        <Link
          href="/"
          className="font-mono text-xs tracking-widest uppercase underline mb-4 sm:mb-10 block w-fit py-2 max-sm:flex max-sm:min-h-11 max-sm:items-center text-(--muted) hover:text-(--fg)"
          data-cuelume-hover="tick"
          data-cuelume-toggle
        >
          ← back
        </Link>

        <header className="mb-10 sm:mb-16">
          <h1 className="font-mono font-black text-[clamp(1.75rem,8.5vw,2.25rem)] sm:text-5xl tracking-tight leading-none mb-2">
            Worth Your Time
          </h1>
          <p className="font-mono text-sm text-(--muted)">
            writings, podcasts, and videos I keep coming back to.
          </p>
        </header>

        {items.length === 0 ? (
          <p className="font-mono text-sm text-(--muted)">nothing here yet.</p>
        ) : (
          <LikesFilter items={items} />
        )}
      </div>
    </main>
  )
}
