import Image from 'next/image'
import type { BookMeta } from '@/lib/books'

import { formatCalendarDate as formatBookDate } from '@/lib/calendar'
import { needsUnoptimizedCover } from '@/lib/safe-url'

function Stars({ rating }: { rating: number }) {
  const pct = Math.min(100, Math.max(0, (rating / 5) * 100))
  return (
    <span className="font-mono text-sm tracking-wider inline-flex flex-wrap items-center gap-x-2 gap-y-1" aria-label={`${rating} out of 5`}>
      <span className="relative inline-block">
        <span className="text-(--muted)">★★★★★</span>
        <span className="absolute inset-0 overflow-hidden whitespace-nowrap" style={{ width: `${pct}%` }}>★★★★★</span>
      </span>
      <span className="text-xs text-(--muted)">{rating}/5</span>
    </span>
  )
}

export default function BookCard({ book, priority }: { book: BookMeta; priority?: boolean }) {
  return (
    <div className="flex h-full flex-col border border-(--border)">
      <div className="group relative w-full aspect-[2/3] bg-(--fg) overflow-hidden shrink-0">
        {book.cover ? (
          <Image
            src={book.cover}
            unoptimized={needsUnoptimizedCover(book.cover)}
            alt={book.title}
            fill
            sizes="(max-width: 499px) 100vw, (max-width: 767px) 50vw, (max-width: 1023px) 33vw, 25vw"
            priority={priority}
            className="object-cover grayscale transition-[filter] duration-300 group-hover:grayscale-0"
          />
        ) : (
          <div className="w-full h-full bg-(--fg) grid place-items-center">
            <span className="font-mono text-[0.6875rem] tracking-[0.2em] uppercase text-(--bg) opacity-40 px-2 text-center">
              No Cover
            </span>
          </div>
        )}
      </div>
      <div className="p-4 sm:p-5 wrap-anywhere flex flex-1 flex-col gap-3 bg-(--bg)">
        <div>
          <h3 className="font-mono font-bold text-sm leading-snug">{book.title}</h3>
          <p className="font-mono text-xs text-(--muted)">{book.author}</p>
        </div>

        {typeof book.rating === 'number' && <Stars rating={book.rating} />}

        {book.summary && (
          <p className="font-mono text-sm sm:text-xs leading-relaxed whitespace-pre-wrap break-words">{book.summary}</p>
        )}

        {book.whatChangedForMe && (
          <div className="pt-3 border-t border-(--border-soft)">
            <p className="font-mono text-[0.6875rem] tracking-widest uppercase text-(--muted) mb-1">
              What changed for me
            </p>
            <p className="font-mono text-sm sm:text-xs leading-relaxed whitespace-pre-wrap break-words">{book.whatChangedForMe}</p>
          </div>
        )}

        {book.finishedDate && (
          <p className="mt-auto ml-auto font-mono text-[0.6875rem] text-(--muted)">
            Finished {formatBookDate(book.finishedDate)}
          </p>
        )}
      </div>
    </div>
  )
}
