import type { Metadata } from 'next'
import { redirect } from 'next/navigation'
import { createServerSupabase } from '@/lib/supabase/server'
import { ProfileForm } from '@/components/profile-form'

export const metadata: Metadata = { title: 'Student profile', robots: { index: false, follow: false } }

export default async function Page() {
  const supabase = await createServerSupabase()
  if (!supabase) redirect('/login?error=configuration')
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login?next=/dashboard/profile')

  const { data: profile } = await supabase.from('profiles').select('display_name,class_level,education_board,preferred_language,account_status').eq('id', user.id).single()
  if (!profile) redirect('/onboarding')

  return <div className="rounded-[28px] bg-white p-7 shadow-sm sm:p-10"><p className="section-kicker">Account settings</p><h1 className="mt-2 text-4xl font-bold text-[#183b32]">Your profile</h1><p className="mt-3 text-slate-600">Email: <strong>{user.email}</strong> <span className="text-sm">(read-only)</span></p><div className="mt-8"><ProfileForm profile={profile} /></div></div>
}
