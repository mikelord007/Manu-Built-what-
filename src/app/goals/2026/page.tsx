import { Suspense } from 'react'
import { connection } from 'next/server'
import GoalsView from '@/components/GoalsView'
import { buildMetadata } from '@/lib/seo'

export const metadata = buildMetadata({
  title: '2026 Goals',
  description: "Manu's 2026 half marathon, reading and hackathon goals.",
  path: '/goals/2026',
})

async function Archive() {
  await connection()
  return <GoalsView year={2026} archive />
}

export default function ArchivePage() {
  return <Suspense><Archive /></Suspense>
}
