import type { Metadata } from 'next'
import { createServerSupabase } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import { ProfileForm } from '@/components/profile-form'

export const metadata: Metadata = { title: 'Profile', robots: { index: false, follow: false } }

export default async function Page({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  const supabase = await createServerSupabase()
  if (!supabase) redirect('/login?error=configuration')
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login?next=/profile')

  const { data: profile } = await supabase
    .from('profiles')
    .select('display_name,class_level,education_board,preferred_language,account_status')
    .eq('id', user.id)
    .single()

  if (!profile) redirect('/onboarding')
  const params = await searchParams

  return (
    <div className="rounded-[28px] bg-white p-7 shadow-sm sm:p-10">
      <p className="section-kicker">Account settings</p>
      <h1 className="mt-2 text-4xl font-bold text-[#183b32]">Your profile</h1>
      <p className="mt-3 text-slate-600">Email: <strong>{user.email}</strong> <span className="text-sm">(read-only)</span></p>
      {params.error === 'account_status' && <div className="mt-5 rounded-2xl border border-amber-200 bg-amber-50 p-4 text-sm leading-6 text-amber-900">{profile.account_status === 'pending_review' ? 'Your account is awaiting institute and guardian authorization. Dashboard learning access is restricted until approval.' : 'Your account is suspended. Please contact the institute.'}</div>}
      <div className="mt-8"><ProfileForm profile={profile} /></div>
    </div>
  )
}
