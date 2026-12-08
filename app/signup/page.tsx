import type { Metadata } from 'next'
import { AuthForm } from '@/components/auth-form'
export const metadata: Metadata = { title: 'Create account', robots:{index:false,follow:false} }
export default function Page(){return <main className="grid min-h-[calc(100vh-80px)] place-items-center bg-[#f4f1e8] px-5 py-16"><div className="w-full max-w-md rounded-[32px] bg-white p-7 shadow-xl sm:p-10"><p className="section-kicker">Join Deepak English Classes</p><h1 className="mt-2 text-4xl font-bold text-[#183b32]">Create account</h1><div className="mt-8"><AuthForm mode="signup" /></div></div></main>}
