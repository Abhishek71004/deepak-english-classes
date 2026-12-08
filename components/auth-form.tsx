'use client'

import { useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { Eye, EyeOff } from 'lucide-react'
import { createClient } from '@/lib/supabase/client'
import { getPostLoginPath } from '@/lib/auth/redirect'
import { loginSchema, signupSchema } from '@/lib/validation'

export function AuthForm({ mode, next = '/dashboard' }: { mode: 'login' | 'signup'; next?: string }) {
  const router = useRouter()
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')
  const [busy, setBusy] = useState(false)
  const [visible, setVisible] = useState(false)

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setBusy(true)
    setError('')
    setNotice('')

    const formData = new FormData(event.currentTarget)
    const supabase = createClient()
    if (!supabase) {
      setError('Authentication is not configured yet. Please add the Supabase environment settings.')
      setBusy(false)
      return
    }

    if (mode === 'signup') {
      const parsed = signupSchema.safeParse({
        fullName: String(formData.get('fullName') || ''),
        email: String(formData.get('email') || ''),
        password: String(formData.get('password') || ''),
        confirmPassword: String(formData.get('confirmPassword') || ''),
        guardianConsent: formData.get('guardianConsent') === 'on',
      })
      if (!parsed.success) {
        setError(parsed.error.issues[0]?.message || 'Please check your details.')
        setBusy(false)
        return
      }

      const { data, error: signUpError } = await supabase.auth.signUp({
        email: parsed.data.email,
        password: parsed.data.password,
        options: {
          data: { full_name: parsed.data.fullName },
          emailRedirectTo: `${window.location.origin}/auth/callback?next=/onboarding`,
        },
      })
      if (signUpError) {
        setError('We could not create the account. Please check the information and try again.')
        setBusy(false)
        return
      }
      if (!data.session) {
        setNotice('Account created. Check your email and confirm the account before signing in.')
        setBusy(false)
        return
      }
      router.replace('/onboarding')
      return
    }

    const parsed = loginSchema.safeParse({
      email: String(formData.get('email') || ''),
      password: String(formData.get('password') || ''),
      next,
    })
    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message || 'Please check your details.')
      setBusy(false)
      return
    }

    try {
      const { data, error: signInError } = await supabase.auth.signInWithPassword({
        email: parsed.data.email,
        password: parsed.data.password,
      })
      if (signInError) {
        setError(signInError.message === 'Invalid login credentials'
          ? 'The email or password is incorrect.'
          : 'We could not sign you in. Please try again.')
        setBusy(false)
        return
      }

      if (!data.user) {
        setError('We could not verify your account. Please try signing in again.')
        setBusy(false)
        return
      }

      const { data: profile, error: profileError } = await supabase
        .from('profiles')
        .select('role,onboarding_completed,class_level,education_board,preferred_language,account_status')
        .eq('id', data.user.id)
        .maybeSingle()

      if (profileError) {
        setError('You are signed in, but your profile could not be loaded. Ask the institute to check the Supabase profile-permissions migration.')
        setBusy(false)
        return
      }
      if (!profile) {
        setError('Your account profile is missing. Please contact the institute.')
        setBusy(false)
        return
      }

      router.replace(getPostLoginPath(profile, next))
    } catch {
      setError('A connection problem prevented sign-in. Please check your internet connection and try again.')
      setBusy(false)
    }
  }

  return (
    <form onSubmit={submit} className="grid gap-5">
      {mode === 'signup' && <label className="field">Student display name<input name="fullName" required autoComplete="name" /></label>}
      <label className="field">Email address<input name="email" type="email" required autoComplete="email" /></label>
      <label className="field">Password
        <span className="relative"><input name="password" type={visible ? 'text' : 'password'} minLength={8} maxLength={72} required autoComplete={mode === 'login' ? 'current-password' : 'new-password'} /><button type="button" aria-label={visible ? 'Hide password' : 'Show password'} onClick={() => setVisible((value) => !value)} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500">{visible ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}</button></span>
      </label>
      {mode === 'signup' && <>
        <label className="field">Confirm password<input name="confirmPassword" type={visible ? 'text' : 'password'} minLength={8} maxLength={72} required autoComplete="new-password" /></label>
        <label className="flex items-start gap-3 text-sm text-slate-600"><input name="guardianConsent" type="checkbox" required className="mt-1 h-4 w-4" /><span>For students under 18, a parent or guardian confirms that they are aware of this account registration. This is an acknowledgement only and does not replace formal consent or safeguarding verification.</span></label>
      </>}
      {mode === 'login' && <Link href="/forgot-password" className="text-right text-sm font-bold text-[#183b32]">Forgot password?</Link>}
      {error && <p role="alert" className="rounded-xl bg-red-50 p-3 text-sm font-semibold text-red-700">{error}</p>}
      {notice && <p role="status" className="rounded-xl bg-green-50 p-3 text-sm font-semibold text-green-800">{notice}</p>}
      <button disabled={busy} className="rounded-full bg-[#183b32] px-6 py-4 font-bold text-white disabled:cursor-not-allowed disabled:opacity-60">{busy ? 'Please wait…' : mode === 'login' ? 'Sign in' : 'Create account'}</button>
      <p className="text-center text-sm text-slate-600">{mode === 'login' ? <>New student? <Link className="font-bold text-[#183b32]" href="/signup">Create an account</Link></> : <>Already registered? <Link className="font-bold text-[#183b32]" href="/login">Sign in</Link></>}</p>
    </form>
  )
}
