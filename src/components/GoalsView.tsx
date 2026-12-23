import { cacheLife } from 'next/cache'
import Link from 'next/link'
import { getAllGoals } from '@/lib/goals'
import GoalCard from '@/components/GoalCard'

export default async function GoalsView({ year, archive = false }: { year: number; archive?: boolean }) {
  'use cache'
  const goals = await getAllGoals(year, archive)
  // Serve the complete last render while refreshing slow integrations.
  const retry = goals.some(goal => goal.dataStale || (goal.progress === null && !goal.half))
  cacheLife({ stale: 30, revalidate: retry ? 30 : 300, expire: 86400 * 30 })

  return (
    <main className="min-h-screen flex flex-col items-center">
      <div className="w-full max-w-5xl px-4 sm:px-6 pt-16 pb-24">
        <nav className="flex flex-wrap gap-2 justify-between mb-6 sm:mb-10 [&>a]:py-2 max-sm:[&>a]:flex max-sm:[&>a]:min-h-11 max-sm:[&>a]:items-center font-mono text-xs tracking-widest uppercase text-(--muted)">
          <Link href={archive ? '/goals' : '/'} className="underline hover:text-(--fg)" data-cuelume-hover="tick" data-cuelume-toggle>
            &larr; {archive ? 'current goals' : 'back'}
          </Link>
          {!archive && year === 2027 && (
            <Link href="/goals/2026" className="underline hover:text-(--fg)" data-cuelume-hover="tick" data-cuelume-toggle>
              2026 Goals &rarr;
            </Link>
          )}
        </nav>

        <header className="mb-10 sm:mb-16">
          <h1 className="font-mono font-black text-[clamp(1.75rem,8.5vw,2.25rem)] sm:text-5xl tracking-tight leading-none mb-2">
            {year} Goals
          </h1>
          <p className="font-mono text-sm text-(--muted)">
            {archive ? "what I was chasing in 2026, and how it went." : "what I'm chasing this year, and how it's going."}
          </p>
        </header>

        {goals.length === 0 ? (
          <p className="font-mono text-sm text-(--muted)">nothing set yet.</p>
        ) : (
          <div className="flex flex-col gap-6">
            {goals.map((goal, i) => (
              <GoalCard key={goal.slug} goal={goal} index={i} />
            ))}
          </div>
        )}
      </div>
    </main>
  )
}
