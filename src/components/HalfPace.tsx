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
  const index = selected ?? weeks.length - 1
  const active = weeks[index]
  const finish = active ? active.finish : half.projected
  const targetPace = Math.floor(target * 60 / HALF_KM)
  const paces = weeks.flatMap(w => w.finish === null ? [] : [w.finish / HALF_KM])
  const fastest = Math.min(targetPace, ...paces)
  const slowest = Math.max(targetPace, ...paces)
  const step = Math.max(30, Math.ceil((slowest - fastest) / 120) * 30)
  const top = Math.floor(fastest / step) * step
  const bottom = Math.max(top + 3 * step, Math.ceil(slowest / step) * step)
  const ticks = Array.from({ length: Math.round((bottom - top) / step) + 1 }, (_, i) => top + i * step)
  // Each button owns a full week of horizontal space, with the dot at its centre.
  const x = (i: number) => (i + 0.5) * 100 / weeks.length
  const y = (pace: number) => (pace - top) * 100 / (bottom - top)
  const line = weeks.map(({ finish }, i) => {
    if (finish === null) return ''
    const command = weeks[i - 1]?.finish == null ? 'M' : 'L'
    return `${command}${x(i)},${y(finish / HALF_KM)}`
  }).join(' ')

  return (
    <div className="font-mono text-xs text-(--muted-strong) tabular-nums">
      <div className="grid grid-cols-3 items-end gap-x-1 sm:flex sm:gap-x-10 [&_strong]:block [&_strong]:text-sm min-[375px]:[&_strong]:text-base sm:[&_strong]:text-xl [&_strong]:text-(--fg)" aria-live="polite">
        <p className="max-sm:max-w-[9ch]">Target pace<strong>{duration(targetPace)}/km</strong></p>
        <p className="max-sm:max-w-[9ch]">Projected pace<strong>{finish === null ? '—' : duration(finish / HALF_KM) + '/km'}</strong></p>
        <p className="max-sm:max-w-[9ch]">Projected finish<strong>{finish === null ? '—' : duration(finish)}</strong></p>
      </div>
      {paces.length > 0 && (
        <figure className="mt-7">
          <figcaption className="flex flex-wrap justify-between gap-1 text-[11px]">
            <span>Weekly projection · min/km</span>
            <span>↑ Faster</span>
          </figcaption>
          <div className="relative ml-10 mt-5 mb-9 h-40 sm:h-44" role="group" aria-label="Weekly half marathon projections"
            onMouseLeave={() => select(null)} onBlur={() => select(null)}>
            {ticks.map(tick => (
              <div key={tick} className="absolute inset-x-0 border-t border-(--border-soft)" style={{ top: `${y(tick)}%` }}>
                <span className="absolute right-full mr-2 -translate-y-1/2 text-[10px]">{duration(tick)}</span>
              </div>
            ))}
            <div className="absolute inset-x-0 border-t border-dashed border-current text-emerald-700 dark:text-emerald-400" style={{ top: `${y(targetPace)}%` }}>
              <span className="absolute right-0 -translate-y-1/2 bg-(--bg) pl-2 text-[11px] font-bold">Target {duration(targetPace)}</span>
            </div>
            <svg aria-hidden="true" className="absolute inset-0 h-full w-full overflow-visible text-(--fg)" viewBox="0 0 100 100" preserveAspectRatio="none">
              <path d={line} fill="none" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" vectorEffect="non-scaling-stroke" />
            </svg>
            <div className="absolute inset-0 flex">
              {weeks.map(({ date, finish }, i) => (
                <button key={date} type="button"
                  aria-label={dateLabel(date) + (finish === null ? ', no estimate' : ', ' + duration(finish / HALF_KM) + '/km, ' + duration(finish))}
                  className="relative min-w-0 flex-1 cursor-pointer focus-visible:outline-offset-2"
                  onMouseEnter={() => select(i)} onFocus={() => select(i)} onClick={() => select(i)}
                  onKeyDown={event => { if (event.key === 'Escape') select(null) }}>
                  {index === i && <span className="absolute inset-y-0 left-1/2 border-l border-dotted border-(--muted)" />}
                  {finish !== null && (
                    <span className={`absolute left-1/2 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-(--fg) ${index === i ? 'size-3 bg-(--fg) ring-4 ring-(--border-soft)' : 'size-2 bg-(--bg)'}`}
                      style={{ top: `${y(finish / HALF_KM)}%` }} />
                  )}
                  {(i === 0 || i === weeks.length - 1 || (i + 1) % 4 === 0) && (
                    <span className={`absolute top-full mt-2 whitespace-nowrap text-[10px] ${i === 0 ? 'left-0' : i === weeks.length - 1 ? 'right-0' : 'left-1/2 -translate-x-1/2'}`}>{dateLabel(date)}</span>
                  )}
                </button>
              ))}
            </div>
          </div>
          <div className="flex flex-wrap items-baseline justify-between gap-2 text-[11px]">
            <span className="font-bold text-(--fg)">{dateLabel(active.date)} · {finish === null ? 'No estimate' : duration(finish / HALF_KM) + '/km'}</span>
            {active.run && <span>WHOOP · {dateLabel(active.run.date)} · {active.run.km.toFixed(2)} km in {duration(active.run.seconds)}</span>}
          </div>
        </figure>
      )}
    </div>
  )
}
