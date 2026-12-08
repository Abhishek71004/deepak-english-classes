import { redirect } from 'next/navigation'
import Link from 'next/link'
import { createServerSupabase } from '@/lib/supabase/server'

export const dynamic = 'force-dynamic'

export default async function Layout({ children }: { children: React.ReactNode }) {
  const supabase = await createServerSupabase()
  if (!supabase) redirect('/login?error=configuration')
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login?next=/dashboard')

  const { data: profile } = await supabase
    .from('profiles')
    .select('display_name,class_level,education_board,preferred_language,onboarding_completed,account_status,role')
    .eq('id', user.id)
    .single()

  if (!profile) redirect('/onboarding')
  if (profile.role === 'admin') redirect('/admin')
  if (profile.role !== 'admin' && (!profile.onboarding_completed || !profile.class_level || !profile.education_board || !profile.preferred_language)) redirect('/onboarding')
  if (profile.account_status !== 'active') redirect('/profile?error=account_status')

  async function logout() {
    'use server'
    const server = await createServerSupabase()
    if (server) await server.auth.signOut()
    redirect('/login')
  }

  return (
    <main className="min-h-screen bg-[#f7f8f5]">
      <div className="mx-auto grid max-w-7xl gap-8 px-5 py-8 lg:grid-cols-[220px_1fr] lg:px-8">
        <aside className="h-fit rounded-[24px] bg-[#183b32] p-5 text-white">
          <div className="mb-7"><p className="text-xs text-white/60">Student portal</p><p className="mt-1 font-bold">{profile.display_name || user.email}</p>{profile.class_level && <p className="mt-1 text-xs text-white/70">Class {profile.class_level}</p>}</div>
          <nav className="grid gap-2 text-sm" aria-label="Student dashboard"><Link className="rounded-xl bg-white/10 px-4 py-3 font-bold" href="/dashboard">Dashboard</Link><Link className="rounded-xl px-4 py-3 text-white/80 hover:bg-white/10" href="/resources">Learning resources</Link><Link className="rounded-xl px-4 py-3 text-white/80 hover:bg-white/10" href="/dashboard/profile">My Profile</Link></nav>
          <form action={logout} className="mt-6 border-t border-white/10 pt-4"><button className="w-full rounded-xl border border-white/20 px-4 py-3 text-sm font-bold hover:bg-white/10">Log out</button></form>
        </aside>
        <section>{children}</section>
      </div>
    </main>
  )
}
