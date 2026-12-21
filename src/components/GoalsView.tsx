import { Suspense } from 'react'
import Link from 'next/link'
import { getAllGoals, type GoalMeta } from '@/lib/goals'
import GoalCard from '@/components/GoalCard'

async function LoadedGoal({ goal, index }: { goal: Promise<GoalMeta>; index: number }) {
  return <GoalCard goal={await goal} index={index} />
}

export default function GoalsView({ year, archive = false }: { year: number; archive?: boolean }) {
  const goals = getAllGoals(year, archive)

  return (
    <main className="min-h-screen flex flex-col items-center">
      <div className="w-full max-w-5xl px-4 sm:px-6 pt-16 pb-24">
        <nav className="flex justify-between mb-10 font-mono text-xs tracking-widest uppercase text-(--muted)">
          <Link href={archive ? '/goals' : '/'} className="underline hover:text-(--fg)" data-cuelume-hover="tick" data-cuelume-toggle>
            &larr; {archive ? 'current goals' : 'back'}
          </Link>
          {!archive && year === 2027 && (
            <Link href="/goals/2026" className="underline hover:text-(--fg)" data-cuelume-hover="tick" data-cuelume-toggle>
              2026 Goals &rarr;
            </Link>
          )}
        </nav>

        <header className="mb-16">
          <h1 className="font-mono font-black text-4xl sm:text-5xl tracking-tight leading-none mb-2">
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
            {goals.map(({ slug, title, goal }, i) => (
              <Suspense key={slug} fallback={
                <div className="border border-(--border) p-6 sm:p-8 font-mono">
                  <h2 className="font-black text-3xl sm:text-4xl tracking-tight">{title}</h2>
                  <p className="mt-6 text-xs text-(--muted)">Loading progress...</p>
                </div>
              }>
                <LoadedGoal goal={goal} index={i} />
              </Suspense>
            ))}
          </div>
        )}
      </div>
    </main>
  )
}
