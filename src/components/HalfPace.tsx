'use client'

import { useState } from 'react'
import { duration, HALF_KM } from '@/lib/running'
import type { HalfStats } from '@/lib/whoop'

function dateLabel(date: string) {
  return new Date(date).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', timeZone: 'UTC' })
}

export default function HalfPace({ half, target }: { half: HalfStats; target: number }) {
  const [selected, select] = useState<number | null>(null)
  const weeks = half.weekly ?? []
  const active = selected === null ? undefined : weeks[selected]
  const finish = active ? active.finish : half.projected
  const targetPace = Math.floor(target * 60 / HALF_KM)
  const paces = weeks.flatMap(w => w.finish === null ? [] : [w.finish / HALF_KM])
  // Faster efforts sit higher.
  const slow = Math.max(targetPace, ...paces) + 30
  const fast = Math.min(targetPace, ...paces) - 15
  const height = (pace: number) => `${(slow - pace) / (slow - fast) * 100}%`

  return (
    <div className="font-mono text-xs text-(--muted) tabular-nums">
      <div className="grid grid-cols-3 items-end gap-x-2 sm:flex sm:gap-x-10 [&_strong]:block [&_strong]:text-base sm:[&_strong]:text-xl [&_strong]:text-(--fg)" aria-live="polite">
        <p>Target pace<strong>{duration(targetPace)}/km</strong></p>
        <p>Projected pace<strong>{finish === null ? '—' : duration(finish / HALF_KM) + '/km'}</strong></p>
        <p>Projected finish<strong>{finish === null ? '—' : duration(finish)}</strong></p>
      </div>
      <div className="mt-5 relative h-28" onMouseLeave={() => select(null)}>
        <div className="absolute inset-0 flex items-end gap-1" role="group" aria-label="Weekly half marathon projections">
          {weeks.map(({ date, finish }, i) => (
            <button
              key={date}
              type="button"
              className="relative flex h-full min-w-0 flex-1 items-end cursor-pointer focus-visible:outline-offset-2"
              aria-label={dateLabel(date) + (finish === null ? ', no estimate' : ', ' + duration(finish / HALF_KM) + '/km, ' + duration(finish))}
              onMouseEnter={() => select(i)}
              onFocus={() => select(i)}
              onClick={() => select(i)}
              onBlur={() => select(null)}
            >
              <span
                className={`w-full rounded-t-[2px] bg-(--fg) ${(selected ?? weeks.length - 1) === i ? '' : 'opacity-35'}`}
                style={{ height: finish === null ? '1px' : height(finish / HALF_KM) }}
              />
              {selected === i && (
                <span className={`absolute -bottom-5 whitespace-nowrap text-(--fg) ${i === 0 ? 'left-0' : i === weeks.length - 1 ? 'right-0' : 'left-1/2 -translate-x-1/2'}`}>
                  {dateLabel(date)}
                </span>
              )}
            </button>
          ))}
        </div>
        <div className="absolute inset-x-0 pointer-events-none border-t border-dashed border-(--muted-strong)" style={{ bottom: height(targetPace) }} />
      </div>
      <div className="flex justify-between mt-1 h-4 text-[11px]">
        {weeks.length > 0 && selected === null && <><span>{dateLabel(weeks[0].date)}</span><span>{dateLabel(weeks[weeks.length - 1].date)}</span></>}
      </div>
    </div>
  )
}
