'use client'
import { useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import { profileSchema } from '@/lib/validation'

export function ProfileForm({ profile }: { profile: { display_name: string | null; class_level: number | null; education_board: string | null; preferred_language: string | null; account_status: string } }) {
  const [status, setStatus] = useState<'idle' | 'saving' | 'saved' | 'error'>('idle')
  const [message, setMessage] = useState('')

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setStatus('saving')
    setMessage('')
    const formData = new FormData(event.currentTarget)
    const parsed = profileSchema.safeParse({
      fullName: String(formData.get('fullName') || ''),
      classLevel: String(formData.get('classLevel') || ''),
      educationBoard: String(formData.get('educationBoard') || ''),
      preferredLanguage: String(formData.get('preferredLanguage') || ''),
    })
    if (!parsed.success) {
      setMessage(parsed.error.issues[0]?.message || 'Please check the form.')
      setStatus('error')
      return
    }

    const supabase = createClient()
    if (!supabase) {
      setMessage('Profile updates are not configured yet.')
      setStatus('error')
      return
    }
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) {
      setMessage('Your session has ended. Please sign in again.')
      setStatus('error')
      return
    }

    const { error } = await supabase.from('profiles').update({
      display_name: parsed.data.fullName,
      class_level: parsed.data.classLevel,
      education_board: parsed.data.educationBoard,
      preferred_language: parsed.data.preferredLanguage,
      onboarding_completed: true,
      updated_at: new Date().toISOString(),
    }).eq('id', user.id)

    if (error) {
      setMessage('We could not save your profile. Please try again.')
      setStatus('error')
    } else {
      setMessage('Profile saved successfully.')
      setStatus('saved')
    }
  }

  return (
    <form onSubmit={submit} className="grid gap-5">
      {profile.account_status === 'pending_review' && <div className="rounded-2xl border border-amber-200 bg-amber-50 p-4 text-sm leading-6 text-amber-900">Your account is awaiting institute and guardian authorization. Learning access may remain restricted until review is complete.</div>}
      {profile.account_status === 'suspended' && <div className="rounded-2xl border border-red-200 bg-red-50 p-4 text-sm leading-6 text-red-800">This account is suspended. Please contact the institute through an authorized channel.</div>}
      <label className="field">Display name<input name="fullName" defaultValue={profile.display_name || ''} required /></label>
      <label className="field">Class<select name="classLevel" required defaultValue={profile.class_level || ''}><option value="" disabled>Select class</option>{Array.from({ length: 7 }, (_, index) => index + 6).map((n) => <option key={n} value={n}>Class {n}</option>)}</select></label>
      <label className="field">Education board<select name="educationBoard" required defaultValue={profile.education_board || ''}><option value="" disabled>Select board</option>{['CBSE', 'ICSE', 'State Board', 'Other'].map((board) => <option key={board}>{board}</option>)}</select></label>
      <label className="field">Preferred explanation language<select name="preferredLanguage" required defaultValue={profile.preferred_language || ''}><option value="" disabled>Select language</option>{['English', 'Hindi', 'Hinglish'].map((language) => <option key={language}>{language}</option>)}</select></label>
      {message && <p role={status === 'saved' ? 'status' : 'alert'} className={`rounded-xl p-3 text-sm font-semibold ${status === 'saved' ? 'bg-green-50 text-green-800' : 'bg-red-50 text-red-700'}`}>{message}</p>}
      <button disabled={status === 'saving'} className="rounded-full bg-[#183b32] px-6 py-4 font-bold text-white disabled:opacity-60">{status === 'saving' ? 'Saving…' : 'Save profile'}</button>
    </form>
  )
}


