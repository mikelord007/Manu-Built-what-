import HomePage, { homeMetadata } from '@/components/HomePage'

export const metadata = homeMetadata

export default function Home() {
  return <HomePage year={2026} />
}
