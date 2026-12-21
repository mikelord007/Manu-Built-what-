import GoalsView from '@/components/GoalsView'
import { buildMetadata } from '@/lib/seo'

export const metadata = buildMetadata({
  title: '2027 Goals',
  description: "Manu's annual goals and live progress toward them.",
  path: '/goals',
})

export default function Goals2027Page() {
  return <GoalsView year={2027} />
}
