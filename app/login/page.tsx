import type { Metadata } from 'next'
import { AuthForm } from '@/components/auth-form'
import { isSafeInternalPath } from '@/lib/validation'

export const metadata: Metadata = { title: 'Sign in', robots: { index: false, follow: false } }

export default async function Page({ searchParams }: { searchParams: Promise<{ next?: string | string[] }> }) {
  const params = await searchParams
  const next = isSafeInternalPath(Array.isArray(params.next) ? params.next[0] : params.next)
  const isAdminLogin = next === '/admin'

  return (
    <main className="grid min-h-[calc(100vh-80px)] place-items-center bg-[#f4f1e8] px-5 py-16">
      <div className="w-full max-w-md rounded-[32px] bg-white p-7 shadow-xl sm:p-10">
        <p className="section-kicker">{isAdminLogin ? 'Administrator access' : 'Student access'}</p>
        <h1 className="mt-2 text-4xl font-bold text-[#183b32]">{isAdminLogin ? 'Admin sign in' : 'Welcome back'}</h1>
        {isAdminLogin && <p className="mt-3 text-sm leading-6 text-slate-600">For authorized institute administrators only.</p>}
        <div className="mt-8"><AuthForm mode="login" next={next} /></div>
      </div>
    </main>
  )
}
