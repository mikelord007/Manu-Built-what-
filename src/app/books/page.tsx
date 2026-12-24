import Link from 'next/link'
import type { Metadata } from 'next'
import {
  getBookData,
  getCurrentlyReading,
  getUpcomingReads,
  getCompletedBooks,
  getYearlyBookStats,
  getCurrentYear,
  getFavoriteQuote,
  withResolvedMetadata,
} from '@/lib/books'
import ReadingCard from '@/components/ReadingCard'
import BookCard from '@/components/BookCard'
import BookStats from '@/components/BookStats'
import { buildMetadata } from '@/lib/seo'

export const metadata: Metadata = buildMetadata({
  title: 'Books',
  description: "What Manu is reading, plans to read, and has finished, plus yearly stats.",
  path: '/books',
})

export default async function BooksPage() {
  const [result, year] = await Promise.all([getBookData(), getCurrentYear()])
  const books = result.data === null ? [] : await withResolvedMetadata(result.data)
  const currentlyReading = getCurrentlyReading(books)
  const upcomingReads = getUpcomingReads(books)
  const completedBooks = getCompletedBooks(books)
  const stats = getYearlyBookStats(books, year)
  const favoriteQuote = getFavoriteQuote(books)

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
            Books
          </h1>
          <p className="font-mono text-sm text-(--muted)">
            what I&apos;m reading, what&apos;s next, and what I&apos;ve finished.
          </p>
        </header>

        {result.data === null ? (
          <p role="status" className="font-mono text-sm text-(--muted)">
            {result.status === 'unconfigured' || result.status === 'misconfigured'
              ? 'Reading data is not connected yet.'
              : 'Reading data is temporarily unavailable. Please try again shortly.'}
          </p>
        ) : (
          <>
            {result.status === 'stale' && (
              <p role="status" className="font-mono text-xs text-(--muted) mb-6">
                Reading updates are temporarily unavailable. Showing the last saved data.
              </p>
            )}
            <BookStats stats={stats} favoriteQuote={favoriteQuote} />

            <section className="mb-10 sm:mb-16">
              <h2 className="font-mono text-xs tracking-widest uppercase text-(--muted) mb-4">
                Currently Reading
              </h2>
              {currentlyReading.length === 0 ? (
                <p className="font-mono text-sm text-(--muted)">nothing in progress right now.</p>
              ) : (
                <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                  {currentlyReading.map((book, i) => (
                    <ReadingCard key={book.id} book={book} priority={i === 0} />
                  ))}
                </div>
              )}
            </section>

            <section className="mb-10 sm:mb-16">
              <h2 className="font-mono text-xs tracking-widest uppercase text-(--muted) mb-4">
                Completed
              </h2>
              {completedBooks.length === 0 ? (
                <p className="font-mono text-sm text-(--muted)">
                  nothing finished yet, first one&apos;s still in progress.
                </p>
              ) : (
                <div className="grid grid-cols-1 min-[500px]:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                  {completedBooks.map(book => (
                    <BookCard key={book.id} book={book} />
                  ))}
                </div>
              )}
            </section>

            <section>
              <h2 className="font-mono text-xs tracking-widest uppercase text-(--muted) mb-4">
                Upcoming Reads
              </h2>
              {upcomingReads.length === 0 ? (
                <p className="font-mono text-sm text-(--muted)">nothing queued yet.</p>
              ) : (
                <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                  {upcomingReads.map(book => (
                    <ReadingCard key={book.id} book={book} />
                  ))}
                </div>
              )}
            </section>
          </>
        )}
      </div>
    </main>
  )
}
