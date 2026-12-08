import { redirect } from 'next/navigation'
import { createServerSupabase } from '@/lib/supabase/server'

export const dynamic = 'force-dynamic'

export default async function Layout({ children }: { children: React.ReactNode }) {
  const supabase = await createServerSupabase()
  if (!supabase) redirect('/login?error=configuration')
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login?next=/profile')

  const { data: profile } = await supabase
    .from('profiles')
    .select('class_level,education_board,preferred_language,onboarding_completed')
    .eq('id', user.id)
    .single()

  if (!profile) redirect('/onboarding')
  if (!profile.onboarding_completed || !profile.class_level || !profile.education_board || !profile.preferred_language) redirect('/onboarding')

  return <main className="min-h-screen bg-[#f7f8f5] py-10"><div className="mx-auto max-w-2xl px-5">{children}</div></main>
}
