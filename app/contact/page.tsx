import type { Metadata } from 'next'
import Link from 'next/link'
import { PublicShell } from '@/components/public-shell'
import { siteConfig } from '@/lib/config'

export const metadata: Metadata = { title: 'Contact', description: 'Contact Deepak English Classes or submit an admission enquiry.' }

export default function Page() {
  const phoneLink = siteConfig.phone ? siteConfig.phone.replace(/[^+0-9]/g, '') : ''
  const whatsapp = /^\+?91[6-9]\d{9}$/.test(phoneLink.replace(/^91/, '+91'))

  return (
    <PublicShell>
      <section className="py-20 sm:py-24">
        <div className="mx-auto max-w-5xl px-5 lg:px-8">
          <p className="section-kicker">Contact</p>
          <h1 className="section-title">Start a conversation about admission</h1>
          <p className="mt-5 max-w-2xl text-lg leading-8 text-slate-600">Use the admission form for a structured enquiry. The institute contact details below appear only when they have been configured.</p>
          <div className="mt-10 grid gap-5 md:grid-cols-2">
            <article className="rounded-[28px] border border-slate-200 p-7"><h2 className="text-xl font-bold text-[#183b32]">Admission enquiry</h2><p className="mt-3 leading-7 text-slate-600">Share the student’s class, board, and guardian contact information securely.</p><Link href="/admissions" className="mt-5 inline-flex rounded-full bg-[#183b32] px-5 py-3 text-sm font-bold text-white">Open admission form</Link></article>
            <article className="rounded-[28px] border border-slate-200 p-7"><h2 className="text-xl font-bold text-[#183b32]">Institute details</h2><div className="mt-4 grid gap-2 text-sm text-slate-600"><p>{siteConfig.address || 'Address not yet configured.'}</p>{siteConfig.email && <a className="font-bold text-[#183b32]" href={`mailto:${siteConfig.email}`}>{siteConfig.email}</a>} {siteConfig.phone && <a className="font-bold text-[#183b32]" href={`tel:${phoneLink}`}>{siteConfig.phone}</a>} {whatsapp && <a className="mt-2 inline-flex rounded-full bg-green-700 px-5 py-3 text-white" href={`https://wa.me/${phoneLink.replace(/[^0-9]/g, '')}`} target="_blank" rel="noopener noreferrer">Contact on WhatsApp</a>}</div></article>
          </div>
        </div>
      </section>
    </PublicShell>
  )
}
