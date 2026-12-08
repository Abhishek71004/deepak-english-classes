import type { Metadata } from 'next'
import { redirect } from 'next/navigation'
import { createServerSupabase } from '@/lib/supabase/server'

export const metadata: Metadata = { title: 'Complete onboarding', robots: { index: false, follow: false } }
export const dynamic = 'force-dynamic'

export default async function Page({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  const supabase = await createServerSupabase()
  if (!supabase) redirect('/login?error=configuration')
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login?next=/onboarding')

  const { data: profile, error: profileError } = await supabase
    .from('profiles')
    .select('role,class_level,education_board,preferred_language')
    .eq('id', user.id)
    .maybeSingle()

  if (profileError) {
    console.error('Onboarding profile lookup failed', profileError.code)
    return <main className="min-h-screen bg-[#f4f1e8] px-5 py-12"><div className="mx-auto max-w-3xl rounded-[32px] bg-white p-8 shadow-xl"><h1 className="text-3xl font-bold text-[#183b32]">Profile unavailable</h1><p className="mt-4 leading-7 text-slate-600">We could not load your profile. Please refresh the page or contact the institute.</p></div></main>
  }
  if (!profile) {
    return <main className="min-h-screen bg-[#f4f1e8] px-5 py-12"><div className="mx-auto max-w-3xl rounded-[32px] bg-white p-8 shadow-xl"><h1 className="text-3xl font-bold text-[#183b32]">Profile not found</h1><p className="mt-4 leading-7 text-slate-600">Your student profile is missing. Please contact the institute before continuing.</p></div></main>
  }
  if (profile.role === 'admin') redirect('/admin')

  const params = await searchParams

  async function savePreferences(formData: FormData) {
    'use server'
    const server = await createServerSupabase()
    if (!server) redirect('/login?error=configuration')
    const { data: { user: currentUser } } = await server.auth.getUser()
    if (!currentUser) redirect('/login?next=/onboarding')

    const { data: currentProfile, error: currentProfileError } = await server
      .from('profiles')
      .select('role')
      .eq('id', currentUser.id)
      .maybeSingle()
    if (currentProfileError) {
      console.error('Onboarding role lookup failed', currentProfileError.code)
      redirect('/onboarding?error=save')
    }
    if (currentProfile?.role === 'admin') redirect('/admin')
    if (!currentProfile) redirect('/onboarding?error=profile')

    const classLevel = Number(formData.get('classLevel'))
    const educationBoard = String(formData.get('educationBoard') || '')
    const preferredLanguage = String(formData.get('preferredLanguage') || '')

    if (!Number.isInteger(classLevel) || classLevel < 6 || classLevel > 12
      || !['CBSE', 'ICSE', 'State Board', 'Other'].includes(educationBoard)
      || !['English', 'Hindi', 'Hinglish'].includes(preferredLanguage)) {
      redirect('/onboarding?error=invalid')
    }

    const { error } = await server.from('profiles').update({
      class_level: classLevel,
      education_board: educationBoard,
      preferred_language: preferredLanguage,
      onboarding_completed: true,
      updated_at: new Date().toISOString(),
    }).eq('id', currentUser.id)

    if (error) {
      console.error('Onboarding preferences update failed', error.code)
      redirect('/onboarding?error=save')
    }
    redirect('/dashboard')
  }

  return (
    <main className="min-h-screen bg-[#f4f1e8] px-5 py-12 sm:py-16">
      <div className="mx-auto max-w-3xl rounded-[32px] bg-white p-6 shadow-xl sm:p-10">
        <p className="section-kicker">Student onboarding</p>
        <h1 className="mt-2 text-4xl font-bold text-[#183b32]">Choose your learning preferences</h1>
        <p className="mt-3 text-slate-600">Select your class and preferred learning format. You can update these later.</p>
        {params.error === 'save' && <p role="alert" className="mt-5 rounded-xl bg-red-50 p-4 text-sm font-semibold text-red-700">We couldn’t save your choices. Please try again or contact the institute.</p>}
        {params.error === 'invalid' && <p role="alert" className="mt-5 rounded-xl bg-red-50 p-4 text-sm font-semibold text-red-700">Please select a class, education board, and preferred language.</p>}
        {params.error === 'profile' && <p role="alert" className="mt-5 rounded-xl bg-red-50 p-4 text-sm font-semibold text-red-700">Your student profile is missing. Please contact the institute.</p>}
        <form action={savePreferences} className="mt-8">
          <fieldset>
            <legend className="font-bold text-[#183b32]">Choose one class</legend>
            <div className="mt-4 grid grid-cols-4 gap-3 sm:grid-cols-7">
              {Array.from({ length: 7 }, (_, index) => index + 6).map((classNumber) => (
                <label key={classNumber} className="cursor-pointer">
                  <input className="peer sr-only" type="radio" name="classLevel" value={classNumber} defaultChecked={profile?.class_level === classNumber} required />
                  <span className="grid min-h-16 place-items-center rounded-2xl border border-slate-200 font-bold text-[#183b32] peer-checked:border-[#183b32] peer-checked:bg-[#183b32] peer-checked:text-white">{classNumber}</span>
                </label>
              ))}
            </div>
          </fieldset>
          <div className="mt-7 grid gap-5 sm:grid-cols-2">
            <label className="field">Education board<select name="educationBoard" required defaultValue={profile?.education_board || ''}><option value="" disabled>Select board</option>{['CBSE', 'ICSE', 'State Board', 'Other'].map((board) => <option key={board}>{board}</option>)}</select></label>
            <label className="field">Preferred explanation language<select name="preferredLanguage" required defaultValue={profile?.preferred_language || ''}><option value="" disabled>Select language</option>{['English', 'Hindi', 'Hinglish'].map((language) => <option key={language}>{language}</option>)}</select></label>
          </div>
          <div className="mt-6 rounded-2xl bg-amber-50 p-4 text-sm leading-6 text-amber-900"><strong>Account review:</strong> Students under 18 may receive restricted access until guardian and account authorization are verified by the institute.</div>
          <button className="mt-7 w-full rounded-full bg-[#183b32] px-6 py-4 font-bold text-white">Save and open dashboard</button>
        </form>
      </div>
    </main>
  )
}
