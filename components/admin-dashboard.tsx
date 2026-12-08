'use client'

import { useState, type FormEvent } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import { adminUpdateSchema, type AdminUpdate } from '@/lib/admin/validation'
import type { AdminAdmission, AdminStudent } from '@/lib/admin/types'

export function AdminDashboard({
  admissions: initialAdmissions,
  students: initialStudents,
}: {
  admissions: AdminAdmission[]
  students: AdminStudent[]
}) {
  const router = useRouter()
  const [admissions, setAdmissions] = useState(initialAdmissions)
  const [students, setStudents] = useState(initialStudents)
  const [drafts, setDrafts] = useState<Record<string, string>>({})
  const [busyKey, setBusyKey] = useState('')
  const [signingOut, setSigningOut] = useState(false)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')

  async function signOut() {
    const supabase = createClient()
    if (!supabase) {
      setError('Authentication is not configured. Please contact the site administrator.')
      return
    }

    setSigningOut(true)
    setError('')
    try {
      const { error: signOutError } = await supabase.auth.signOut()
      if (signOutError) {
        setError('We could not sign you out. Please try again.')
        return
      }
      router.replace('/login')
      router.refresh()
    } catch {
      setError('A connection problem prevented sign-out. Please try again.')
    } finally {
      setSigningOut(false)
    }
  }

  async function saveUpdate(event: FormEvent<HTMLFormElement>, resource: AdminUpdate['resource'], id: string) {
    event.preventDefault()
    const formData = new FormData(event.currentTarget)
    const parsed = adminUpdateSchema.safeParse({
      resource,
      id,
      status: formData.get('status'),
    })

    if (!parsed.success) {
      setError('Choose a valid status before saving.')
      return
    }

    const key = `${resource}:${id}`
    setBusyKey(key)
    setError('')
    setNotice('')

    try {
      const response = await fetch('/api/admin', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(parsed.data),
      })

      if (!response.ok) {
        if (response.status === 401) {
          router.replace('/login?next=/admin')
          router.refresh()
          return
        }
        setError('We could not save this update. Refresh the page and try again.')
        return
      }

      if (parsed.data.resource === 'admission') {
        const status = parsed.data.status
        setAdmissions((current) => current.map((item) => item.id === id
          ? { ...item, status }
          : item))
      } else {
        const accountStatus = parsed.data.status
        setStudents((current) => current.map((item) => item.id === id
          ? { ...item, account_status: accountStatus }
          : item))
      }
      setDrafts((current) => ({ ...current, [key]: parsed.data.status }))
      setNotice('Status updated.')
    } catch {
      setError('A network problem prevented the update. Please try again.')
    } finally {
      setBusyKey('')
    }
  }

  return (
    <main className="min-h-screen bg-[#f7f8f5] px-5 py-10 sm:py-14">
      <div className="mx-auto grid max-w-7xl gap-8">
        <header className="rounded-[28px] bg-[#183b32] p-7 text-white sm:p-9">
          <div className="flex flex-col gap-5 sm:flex-row sm:items-start sm:justify-between">
            <div>
              <p className="text-xs font-bold uppercase tracking-[.18em] text-[#dbc17d]">Institute administrator</p>
              <h1 className="mt-3 text-3xl font-bold sm:text-4xl">Admissions and student review</h1>
              <p className="mt-3 text-white/75">Review recent enquiries and manage student account access.</p>
            </div>
            <div className="flex flex-wrap gap-3">
              <Link href="/" className="rounded-full border border-white/30 px-4 py-2.5 text-sm font-bold text-white hover:bg-white/10">View website</Link>
              <button type="button" onClick={() => { void signOut() }} disabled={signingOut} className="rounded-full bg-white px-4 py-2.5 text-sm font-bold text-[#183b32] disabled:opacity-60">{signingOut ? 'Signing out…' : 'Log out'}</button>
            </div>
          </div>
        </header>

        {error && <p role="alert" className="rounded-xl bg-red-50 p-4 text-sm font-semibold text-red-700">{error}</p>}
        {notice && <p role="status" className="rounded-xl bg-green-50 p-4 text-sm font-semibold text-green-800">{notice}</p>}

        <section aria-label="Review summary" className="grid gap-4 sm:grid-cols-3">
          {[
            { label: 'New enquiries', value: admissions.filter((item) => item.status === 'new').length },
            { label: 'Pending accounts', value: students.filter((student) => student.account_status === 'pending_review').length },
            { label: 'Active students', value: students.filter((student) => student.account_status === 'active').length },
          ].map(({ label, value }) => (
            <article key={label} className="rounded-2xl border border-slate-200 bg-white p-5">
              <p className="text-sm text-slate-500">{label}</p>
              <strong className="mt-1 block text-2xl text-[#183b32]">{value}</strong>
            </article>
          ))}
        </section>

        <section className="grid gap-5">
          <div>
            <h2 className="text-2xl font-bold text-[#183b32]">Admission enquiries</h2>
            <p className="mt-1 text-sm text-slate-600">Showing the 100 most recent enquiries.</p>
          </div>
          {admissions.length === 0 && <p className="rounded-2xl bg-white p-6 text-slate-600">No enquiries yet.</p>}
          {admissions.map((item) => {
            const key = `admission:${item.id}`
            return (
              <article key={item.id} className="grid gap-5 rounded-2xl bg-white p-5 shadow-sm md:grid-cols-[1fr_auto] md:items-center">
                <div>
                  <h3 className="font-bold text-[#183b32]">{item.guardian_name} · Class {item.class_level}</h3>
                  <p className="mt-1 text-sm text-slate-600">{item.phone}{item.email ? ` · ${item.email}` : ''} · {item.education_board}</p>
                  {item.message && <p className="mt-3 whitespace-pre-wrap text-sm leading-6 text-slate-700">{item.message}</p>}
                  <p className="mt-2 text-xs text-slate-500">{new Date(item.created_at).toLocaleString()}</p>
                </div>
                <form onSubmit={(event) => { void saveUpdate(event, 'admission', item.id) }} className="flex items-center gap-2">
                  <label className="sr-only" htmlFor={`admission-${item.id}`}>Enquiry status</label>
                  <select id={`admission-${item.id}`} name="status" value={drafts[key] ?? item.status} onChange={(event) => setDrafts((current) => ({ ...current, [key]: event.target.value }))} className="rounded-xl border border-slate-200 px-3 py-2 text-sm">
                    <option value="new">New</option><option value="contacted">Contacted</option><option value="closed">Closed</option>
                  </select>
                  <button disabled={busyKey === key} className="rounded-full bg-[#183b32] px-4 py-2 text-sm font-bold text-white disabled:opacity-60">{busyKey === key ? 'Saving…' : 'Save'}</button>
                </form>
              </article>
            )
          })}
        </section>

        <section className="grid gap-5">
          <div>
            <h2 className="text-2xl font-bold text-[#183b32]">Student accounts</h2>
            <p className="mt-1 text-sm text-slate-600">Approve pending accounts or suspend access when required.</p>
          </div>
          {students.length === 0 && <p className="rounded-2xl bg-white p-6 text-slate-600">No student accounts yet.</p>}
          {students.map((student) => {
            const key = `student:${student.id}`
            return (
              <article key={student.id} className="grid gap-5 rounded-2xl bg-white p-5 shadow-sm md:grid-cols-[1fr_auto] md:items-center">
                <div>
                  <h3 className="font-bold text-[#183b32]">{student.display_name || 'Student account'}</h3>
                  <p className="mt-1 text-sm text-slate-600">{student.email || 'No email'}{student.class_level ? ` · Class ${student.class_level}` : ''}</p>
                  <p className="mt-2 text-xs text-slate-500">Registered {new Date(student.created_at).toLocaleString()}</p>
                </div>
                <form onSubmit={(event) => { void saveUpdate(event, 'student', student.id) }} className="flex items-center gap-2">
                  <label className="sr-only" htmlFor={`student-${student.id}`}>Student account status</label>
                  <select id={`student-${student.id}`} name="status" value={drafts[key] ?? student.account_status} onChange={(event) => setDrafts((current) => ({ ...current, [key]: event.target.value }))} className="rounded-xl border border-slate-200 px-3 py-2 text-sm">
                    <option value="pending_review">Pending review</option><option value="active">Active</option><option value="suspended">Suspended</option>
                  </select>
                  <button disabled={busyKey === key} className="rounded-full bg-[#183b32] px-4 py-2 text-sm font-bold text-white disabled:opacity-60">{busyKey === key ? 'Saving…' : 'Save'}</button>
                </form>
              </article>
            )
          })}
        </section>
      </div>
    </main>
  )
}
