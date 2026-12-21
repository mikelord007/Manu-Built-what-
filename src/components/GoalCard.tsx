'use client'

import { useRef } from 'react'
import type { GoalMeta } from '@/lib/goals'
import WeeklyRunChart from './WeeklyRunChart'
import { formatCalendarDate } from '@/lib/calendar'

function formatGoalDate(date: string): string {
  return formatCalendarDate(date, true)
}

function formatNumber(n: number): string {
  return Number.isInteger(n) ? String(n) : n.toFixed(1)
}

function ProgressBar({
  progress,
  target,
  unit,
  label,
}: {
  progress: number
  target: number
  unit: string
  label: string
}) {
  const pct = target > 0 ? Math.min(100, Math.max(0, (progress / target) * 100)) : 0
  return (
    <div>
      <div className="h-2 border border-(--border) bg-(--bg)">
        <div className="h-full bg-(--fg)" style={{ width: `${pct}%` }} />
      </div>
      <p className="font-mono text-xs text-(--muted) mt-2">
        {label}: {formatNumber(progress)} out of {formatNumber(target)} {unit}
      </p>
    </div>
  )
}

function HalfMarathonRecap() {
  const dialog = useRef<HTMLDialogElement>(null)

  return (
    <>
      <button
        type="button"
        aria-haspopup="dialog"
        aria-controls="half-marathon-recap"
        className="cursor-pointer font-bold underline underline-offset-2 hover:no-underline"
        onClick={() => dialog.current?.showModal()}
      >
        Completed
      </button>
      <dialog
        ref={dialog}
        id="half-marathon-recap"
        aria-labelledby="half-marathon-recap-title"
        className="m-auto max-h-[85dvh] w-[calc(100%-2rem)] max-w-md overflow-auto border border-(--border) bg-(--bg) p-5 text-(--fg) backdrop:bg-black/55 sm:p-7"
      >
        <div className="flex items-start justify-between gap-4">
          <h3 id="half-marathon-recap-title" className="font-mono text-lg font-bold">My first half marathon</h3>
          <button type="button" onClick={() => dialog.current?.close()} className="shrink-0 cursor-pointer underline underline-offset-2">Close</button>
        </div>
        <p className="mt-3 leading-6">Times Internet Half Marathon, Bengaluru · <time dateTime="2026-12-20">Dec 20, 2026</time></p>
        <p className="mt-2 leading-6">I crossed the finish line, then kept running until my tracker hit 21.1 km.</p>
        <a href="https://strava.app.link/BAbcXlEW28b" target="_blank" rel="noopener noreferrer" className="mt-4 inline-block font-bold underline underline-offset-2">Open activity in Strava ↗</a>
        <p className="mt-2 text-(--muted)">Strava asks visitors to sign in for the map, splits, photos, and videos.</p>
      </dialog>
    </>
  )
}

export default function GoalCard({ goal, index }: { goal: GoalMeta; index: number }) {
  const number = String(index + 1).padStart(2, '0')

  return (
    <div className="border border-(--border) bg-(--bg) p-6 sm:p-8">
      <div>
        <p className="font-mono text-xs tracking-widest text-(--muted) mb-2">{number}</p>
        <h2 className="font-mono font-black text-3xl sm:text-4xl tracking-tight leading-none flex items-center gap-3">
          {goal.title}
          {goal.dataStale && (
            <span
              className="text-amber-500 text-xl shrink-0"
              title="Live data unavailable right now, showing a cached number."
              aria-label="Live data unavailable"
            >
              ⚠
            </span>
          )}
        </h2>
        {goal.why && <p className="font-mono text-sm text-(--muted) mt-2 max-w-lg">{goal.why}</p>}
        {goal.slug === 'half-marathon' && (
          <div className="font-mono text-xs text-(--fg) mt-3">
            <HalfMarathonRecap /> <time dateTime="2026-12-20">Dec 20, 2026</time>
            {' · Times Internet Half Marathon, Bengaluru'}
          </div>
        )}
        {goal.slug === 'win-hackathons' && (
          <p className="font-mono text-xs text-(--fg) mt-3">
            <strong>Completed</strong> {' · Build Party was win #3'}
          </p>
        )}
      </div>

      <div className="max-w-xl mt-6">
        {goal.progress === null ? (
          <p role="status" className="font-mono text-xs text-(--muted)">
            Progress is currently unavailable. Please try again shortly.
          </p>
        ) : (
          <ProgressBar progress={goal.progress} target={goal.target} unit={goal.unit} label={goal.progressLabel} />
        )}
      </div>

      <div className="max-w-xl mt-6 flex flex-col gap-5">
        {goal.whoop && goal.currentYear && (
          <>
            <WeeklyRunChart weeklyDistanceKm={goal.whoop.weeklyDistanceKm} year={goal.currentYear} />
            <div className="flex flex-wrap gap-x-6 gap-y-1 font-mono text-[10px] text-(--muted)">
              <span>{goal.whoop.streakWeeks} week{goal.whoop.streakWeeks === 1 ? '' : 's'} streak</span>
              <span>{formatNumber(goal.whoop.totalDistanceYearKm)} km this year</span>
              {goal.whoop.mostRecentRun && (
                <span>
                  Last run {formatGoalDate(goal.whoop.mostRecentRun.date)}, {formatNumber(goal.whoop.mostRecentRun.distanceKm)} km
                </span>
              )}
            </div>
          </>
        )}

        {goal.externalUrl && (
          <a
            href={goal.externalUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="font-mono text-xs underline hover:no-underline w-fit"
            data-cuelume-hover="tick"
            data-cuelume-toggle
          >
            [ Follow on Strava ]
          </a>
        )}

        {goal.lastFinishedBook && (
          <p className="font-mono text-xs text-(--muted)">
            Last finished: <span className="text-(--fg)">{goal.lastFinishedBook.title}</span> by{' '}
            {goal.lastFinishedBook.author}
            {goal.lastFinishedBook.finishedDate && `, ${formatGoalDate(goal.lastFinishedBook.finishedDate)}`}
          </p>
        )}

        {goal.wins && goal.wins.length > 0 && (
          <div className="flex flex-col gap-2">
            <p className="font-mono text-[10px] tracking-widest uppercase text-(--muted)">Wins</p>
            {goal.wins.map(win => (
              <div key={win.id} className="flex flex-wrap items-center gap-x-4 gap-y-2 font-mono text-xs">
                <span className="font-bold break-words min-w-0 max-w-full">{win.projectTitle}</span>
                {win.projectUrl && <a
                  href={win.projectUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="underline hover:no-underline"
                  data-cuelume-hover="tick"
                  data-cuelume-toggle
                >
                  [ Project ]
                </a>}
                {win.tweetUrl && <a
                  href={win.tweetUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="underline hover:no-underline"
                  data-cuelume-hover="tick"
                  data-cuelume-toggle
                >
                  [ Tweet ]
                </a>}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
