import { redirect } from 'next/navigation'
import { AdminDashboard } from '@/components/admin-dashboard'
import { getAdminAccess } from '@/lib/admin/access'

export const metadata = { title: 'Staff review', robots: { index: false, follow: false } }
export const dynamic = 'force-dynamic'

export default async function AdminPage() {
  const access = await getAdminAccess()

  if (!access.ok) {
    if (access.reason === 'unauthenticated') redirect('/login?next=/admin')
    if (access.reason === 'forbidden') redirect('/')

    return (
      <main className="min-h-screen bg-[#f7f8f5] px-5 py-12">
        <section className="mx-auto max-w-3xl rounded-[28px] bg-white p-8 shadow-sm">
          <h1 className="text-3xl font-bold text-[#183b32]">Staff dashboard unavailable</h1>
          <p className="mt-4 leading-7 text-slate-600">
            Configure the Supabase public URL and publishable key, plus the server-only
            SUPABASE_SECRET_KEY, then try again.
          </p>
        </section>
      </main>
    )
  }

  const [admissionsResult, studentsResult] = await Promise.all([
    access.supabase
      .from('admission_enquiries')
      .select('id,guardian_name,phone,email,class_level,education_board,message,status,created_at')
      .order('created_at', { ascending: false })
      .limit(100),
    access.supabase
      .from('profiles')
      .select('id,display_name,email,class_level,account_status,created_at')
      .eq('role', 'student')
      .order('created_at', { ascending: false })
      .limit(100),
  ])

  const queryError = admissionsResult.error ?? studentsResult.error
  if (queryError) {
    const resource = admissionsResult.error ? 'admission enquiries' : 'student accounts'
    console.error('Staff dashboard data query failed', { resource, code: queryError.code })
    return (
      <main className="min-h-screen bg-[#f7f8f5] px-5 py-12">
        <section role="alert" className="mx-auto max-w-3xl rounded-[28px] bg-white p-8 shadow-sm">
          <h1 className="text-3xl font-bold text-[#183b32]">Admin records could not be loaded</h1>
          <p className="mt-4 leading-7 text-slate-600">
            Supabase denied access to {resource}. Ask the site administrator to apply
            `202612080003_server_role_permissions.sql` and verify the server-only Supabase key,
            then refresh this page.
          </p>
          <a href="/admin" className="mt-6 inline-flex rounded-full bg-[#183b32] px-5 py-3 text-sm font-bold text-white">Refresh dashboard</a>
        </section>
      </main>
    )
  }

  return (
    <AdminDashboard
      admissions={admissionsResult.data ?? []}
      students={studentsResult.data ?? []}
    />
  )
}
