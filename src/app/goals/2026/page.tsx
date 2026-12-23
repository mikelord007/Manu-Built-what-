import GoalsView from '@/components/GoalsView'
import { buildMetadata } from '@/lib/seo'

export const metadata = buildMetadata({
  title: '2026 Goals',
  description: "Manu's 2026 half marathon, reading and hackathon goals.",
  path: '/goals/2026',
  image: '/half-marathon-2026/runners.webp',
  imageAlt: 'Runners in Bengaluru before dawn at the Times Internet Half Marathon',
})

export default function ArchivePage() {
  return <GoalsView year={2026} archive />
}
