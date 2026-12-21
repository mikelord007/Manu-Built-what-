import GoalsView from '@/components/GoalsView'
import { buildMetadata } from '@/lib/seo'

export const metadata = buildMetadata({
  title: '2026 Goals',
  description: "Manu's 2026 half marathon, reading and hackathon goals.",
  path: '/goals/2026',
})

export default function ArchivePage() {
  return <GoalsView year={2026} archive />
}
