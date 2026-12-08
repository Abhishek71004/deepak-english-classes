import { PublicShell } from '@/components/public-shell'
import HomePage from './(public)/page'

export { metadata } from './(public)/page'

export default function Page() {
  return (
    <PublicShell>
      <HomePage />
    </PublicShell>
  )
}
