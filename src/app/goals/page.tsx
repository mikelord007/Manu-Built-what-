import GoalsView from '@/components/GoalsView'
import { buildMetadata } from '@/lib/seo'

export const metadata = buildMetadata({
  title: 'Goals',
  description: "Manu's annual goals and live progress toward them.",
  path: '/goals',
})

export default function GoalsPage() {
  return <GoalsView year={2026} />
}
