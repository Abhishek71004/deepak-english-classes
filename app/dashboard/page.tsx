import type { Metadata } from 'next'
import Link from 'next/link'
import { redirect } from 'next/navigation'
import { ArrowRight, BookOpen, GraduationCap, Languages, ShieldCheck } from 'lucide-react'
import { createServerSupabase } from '@/lib/supabase/server'

export const metadata: Metadata = { title: 'Student dashboard', robots: { index: false, follow: false } }

export default async function Page() {
  const supabase = await createServerSupabase()
  if (!supabase) redirect('/login?error=configuration')
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login?next=/dashboard')
  const { data: profile, error } = await supabase
    .from('profiles')
    .select('display_name,class_level,education_board,preferred_language,account_status')
    .eq('id', user.id)
    .maybeSingle()

  if (error) {
    console.error('Student dashboard profile lookup failed', error.code)
    return (
      <section role="alert" className="rounded-[28px] bg-white p-7 shadow-sm sm:p-9">
        <h1 className="text-2xl font-bold text-[#183b32]">Your dashboard could not load</h1>
        <p className="mt-3 leading-7 text-slate-600">Ask the institute to verify the Supabase profile-permissions migration, then refresh this page.</p>
      </section>
    )
  }
  if (!profile) redirect('/onboarding?error=profile')

  const details = [
    { title: 'My class', value: `Class ${profile.class_level}`, icon: GraduationCap },
    { title: 'Education board', value: profile.education_board, icon: BookOpen },
    { title: 'Preferred language', value: profile.preferred_language, icon: Languages },
    { title: 'Account status', value: profile.account_status === 'active' ? 'Active' : 'Pending review', icon: ShieldCheck },
  ]

  return (
    <div className="grid gap-6">
      <header className="rounded-[28px] bg-[#183b32] p-7 text-white shadow-sm sm:p-9">
        <p className="text-xs font-bold uppercase tracking-[.18em] text-[#dbc17d]">Student dashboard</p>
        <h1 className="mt-3 text-3xl font-bold sm:text-4xl">Welcome, {profile.display_name || user.email}</h1>
        <p className="mt-3 text-white/75">Your account is active. Your class and learning preferences are shown below.</p>
      </header>

      <section aria-label="Account overview" className="grid gap-4 sm:grid-cols-2">
        {details.map(({ title, value, icon: Icon }) => (
          <article key={title} className="rounded-[24px] border border-slate-200 bg-white p-6">
            <Icon className="h-7 w-7 text-[#b68a35]" />
            <p className="mt-4 text-sm text-slate-500">{title}</p>
            <strong className="mt-1 block text-xl text-[#183b32]">{value}</strong>
          </article>
        ))}
      </section>

      <section className="grid gap-4 lg:grid-cols-2">
        <article className="rounded-[24px] bg-white p-6">
          <p className="text-xs font-bold uppercase tracking-[.16em] text-[#b68a35]">Profile</p>
          <h2 className="mt-2 text-xl font-bold text-[#183b32]">Keep your learning preferences up to date</h2>
          <p className="mt-2 leading-7 text-slate-600">Change your display name, class, board, or preferred explanation language.</p>
          <Link href="/dashboard/profile" className="mt-5 inline-flex items-center gap-2 font-bold text-[#183b32]">Update profile <ArrowRight className="h-4 w-4" /></Link>
        </article>
        <article className="rounded-[24px] bg-white p-6">
          <p className="text-xs font-bold uppercase tracking-[.16em] text-[#b68a35]">Learning tools</p>
          <h2 className="mt-2 text-xl font-bold text-[#183b32]">Course content is being prepared</h2>
          <p className="mt-2 leading-7 text-slate-600">Lessons, practice tests, and progress tracking are not available yet. Chankya AI remains disabled for this phase.</p>
          <Link href="/resources" className="mt-5 inline-flex items-center gap-2 font-bold text-[#183b32]">View learning resources <ArrowRight className="h-4 w-4" /></Link>
        </article>
      </section>
    </div>
  )
}
