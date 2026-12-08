import type { Metadata } from 'next'
import { PublicShell } from '@/components/public-shell'
import { AdmissionForm } from '@/components/admission-form'
export const metadata: Metadata = { title: 'Admissions' }

export default function Page(){return <PublicShell><section className="bg-[#f4f1e8] py-20"><div className="mx-auto grid max-w-6xl gap-10 px-5 lg:grid-cols-[.7fr_1.3fr] lg:px-8"><div><p className="section-kicker">Admissions</p><h1 className="text-5xl font-bold leading-tight tracking-tight text-[#183b32]">Take your next step.</h1><p className="mt-5 max-w-md leading-8 text-slate-600">Share your learning interest. The admissions team can use this enquiry to understand your goals and recommend a suitable course.</p></div><AdmissionForm /></div></section></PublicShell>}
