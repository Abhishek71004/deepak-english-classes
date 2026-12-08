'use client'

import { useState } from 'react'
import { admissionSchema } from '@/lib/validation'

export function AdmissionForm() {
  const [status, setStatus] = useState<'idle' | 'loading' | 'success' | 'error'>('idle')
  const [message, setMessage] = useState('')

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setStatus('loading')
    setMessage('')

    const form = event.currentTarget
    const formData = new FormData(form)
    const values = {
      guardianName: String(formData.get('guardianName') || ''),
      email: String(formData.get('email') || ''),
      phone: String(formData.get('phone') || ''),
      classLevel: String(formData.get('classLevel') || ''),
      educationBoard: String(formData.get('educationBoard') || ''),
      message: String(formData.get('message') || ''),
      consent: formData.get('consent') === 'on',
      website: String(formData.get('website') || ''),
    }

    const parsed = admissionSchema.safeParse(values)
    if (!parsed.success) {
      setMessage(parsed.error.issues[0]?.message || 'Please check the highlighted information.')
      setStatus('error')
      return
    }

    try {
      const response = await fetch('/api/admissions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(parsed.data),
      })
      const result = await response.json()
      if (!response.ok) {
        setMessage(result.message || 'We could not submit your enquiry. Please try again.')
        setStatus('error')
        return
      }
      setStatus('success')
      form.reset()
    } catch {
      setMessage('A network problem prevented submission. Please check your connection and try again.')
      setStatus('error')
    }
  }

  if (status === 'success') {
    return (
      <div className="rounded-[28px] bg-white p-8 shadow-xl">
        <div className="grid h-12 w-12 place-items-center rounded-full bg-[#183b32] text-xl text-white">✓</div>
        <h2 className="mt-5 text-2xl font-bold text-[#183b32]">Enquiry received</h2>
        <p className="mt-3 text-slate-600">Thank you. Your admission enquiry has been recorded securely.</p>
        <button type="button" onClick={() => setStatus('idle')} className="mt-6 rounded-full border border-[#183b32]/20 px-5 py-3 text-sm font-bold text-[#183b32]">Submit another enquiry</button>
      </div>
    )
  }

  return (
    <form onSubmit={submit} className="grid gap-5 rounded-[28px] bg-white p-6 shadow-xl sm:grid-cols-2 sm:p-10">
      <input name="website" tabIndex={-1} autoComplete="off" className="hidden" aria-hidden="true" />
      <label className="field">Parent/guardian name<input name="guardianName" required autoComplete="name" /></label>
      <label className="field">Phone number<input name="phone" required inputMode="tel" autoComplete="tel" placeholder="10-digit mobile number" /></label>
      <label className="field">Email address <span className="font-normal text-slate-500">(optional)</span><input name="email" type="email" autoComplete="email" /></label>
      <label className="field">Student’s class<select name="classLevel" required defaultValue=""><option value="" disabled>Select class</option>{Array.from({ length: 7 }, (_, i) => i + 6).map((n) => <option key={n} value={n}>Class {n}</option>)}</select></label>
      <label className="field sm:col-span-2">Preferred board<select name="educationBoard" required defaultValue=""><option value="" disabled>Select board</option>{['CBSE', 'ICSE', 'State Board', 'Other'].map((board) => <option key={board}>{board}</option>)}</select></label>
      <label className="field sm:col-span-2">Additional message <span className="font-normal text-slate-500">(optional)</span><textarea name="message" rows={4} maxLength={1000} /></label>
      <label className="flex items-start gap-3 text-sm text-slate-600 sm:col-span-2"><input name="consent" type="checkbox" required className="mt-1 h-4 w-4" /><span>I have read the privacy notice and consent to being contacted about this admission enquiry.</span></label>
      {message && <p role="alert" className="rounded-xl bg-red-50 p-3 text-sm font-semibold text-red-700 sm:col-span-2">{message}</p>}
      <button disabled={status === 'loading'} className="rounded-full bg-[#183b32] px-6 py-4 font-bold text-white disabled:cursor-not-allowed disabled:opacity-60 sm:col-span-2">{status === 'loading' ? 'Submitting…' : 'Submit enquiry'}</button>
    </form>
  )
}
