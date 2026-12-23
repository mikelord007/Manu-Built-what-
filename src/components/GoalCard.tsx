import HalfPace from './HalfPace'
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

function CompletedStamp({ slug }: { slug: string }) {
  const ink = `stamp-ink-${slug}`
  return (
    <svg
      role="img"
      aria-label="Completed"
      viewBox="0 0 200 54"
      className="pointer-events-none absolute right-6 top-5 w-28 -rotate-6 text-[#b4332b] dark:text-[#ff8978] sm:right-10 sm:top-12 sm:w-40 lg:w-48"
    >
      <defs>
        <filter id={ink}>
          <feTurbulence type="fractalNoise" baseFrequency=".46" numOctaves="3" seed="4" />
          <feColorMatrix type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 5 -1.35" />
          <feComposite in="SourceGraphic" operator="in" />
        </filter>
      </defs>
      <g filter={`url(#${ink})`} stroke="currentColor" fill="none">
        <rect x="3" y="3" width="194" height="48" rx="5" strokeWidth="4" />
        <rect x="8" y="8" width="184" height="38" rx="2" strokeWidth="1.5" />
        <text x="100" y="36" textAnchor="middle" fill="currentColor" strokeWidth=".8"
          fontSize="26" letterSpacing="2" className="font-mono font-black">COMPLETED</text>
      </g>
    </svg>
  )
}

export default function GoalCard({ goal, index }: { goal: GoalMeta; index: number }) {
  const number = String(index + 1).padStart(2, '0')
  const race2026 = goal.slug === 'half-marathon' && goal.deadline.startsWith('2026-')
  const wins2026 = goal.slug === 'win-hackathons' && goal.deadline.startsWith('2026-')
  // Confirmed results survive missing feeds and the rolling mileage window.
  const completed = race2026 || wins2026 || (goal.half !== undefined
    ? goal.half?.best != null && goal.half.best < goal.target * 60
    : goal.target > 0 && goal.progress !== null && goal.progress >= goal.target)

  return (
    <div className="relative border border-(--border) bg-(--bg) p-6 sm:p-8">
      {completed && <CompletedStamp slug={goal.slug} />}
      <div className={completed ? 'max-sm:[&>h2]:mt-6 sm:pr-48 lg:pr-56' : undefined}>
        <p className="font-mono text-xs tracking-widest text-(--muted) mb-2">{number}</p>
        <h2 className="font-mono font-black text-3xl sm:text-4xl tracking-tight leading-none flex items-center gap-3">
          {goal.title}
          {goal.dataStale && <span className="sr-only">Showing last synced stats</span>}
        </h2>
        {goal.why && <p className="font-mono text-sm text-(--muted) mt-2 max-w-lg">{goal.why}</p>}
        {race2026 && (
          <p className="font-mono text-xs text-(--fg) mt-3">
            <a
              href="https://www.strava.com/activities/21404673135"
              target="_blank"
              rel="noopener noreferrer"
              className="underline underline-offset-2 hover:no-underline"
              data-cuelume-hover="tick"
              data-cuelume-toggle
            >
              <strong>Completed</strong> <time dateTime="2026-12-20">Dec 20, 2026</time>
              {' · Times Internet Half Marathon, Bengaluru'}
            </a>
          </p>
        )}
        {wins2026 && (
          <p className="font-mono text-xs text-(--fg) mt-3">
            <strong>Completed</strong> {' · Build Party was win #3'}
          </p>
        )}
      </div>

      <div className="max-w-xl mt-6">
        {goal.half ? (
          <HalfPace half={goal.half} target={goal.target} />
        ) : goal.progress === null ? (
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
              <span>{formatNumber(goal.whoop.totalDistanceYearKm)} km {goal.archive ? `in ${goal.currentYear}` : 'this year'}</span>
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
