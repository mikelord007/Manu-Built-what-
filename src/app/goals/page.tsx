import { Suspense } from 'react'
import { connection } from 'next/server'
import GoalsView from '@/components/GoalsView'
import { goalsYear } from '@/lib/calendar'
import { buildMetadata } from '@/lib/seo'

export const metadata = buildMetadata({
  title: 'Goals',
  description: "Manu's annual goals and live progress toward them.",
  path: '/goals',
})

type GoalsProps = { searchParams: Promise<{ preview?: string | string[] }> }

async function CurrentGoals({ searchParams }: GoalsProps) {
  await connection()
  const preview = process.env.NODE_ENV === 'development' && (await searchParams).preview === '2027'
  return <GoalsView year={preview ? 2027 : goalsYear(new Date())} />
}

export default function GoalsPage(props: GoalsProps) {
  return (
    <Suspense fallback={<p className="p-8 font-mono text-sm">Loading goals...</p>}>
      <CurrentGoals {...props} />
    </Suspense>
  )
}
