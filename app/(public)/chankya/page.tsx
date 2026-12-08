import type { Metadata } from 'next'
import Link from 'next/link'

export const metadata: Metadata = { title: 'Chankya AI', description: 'Learn English with class-aware explanations from Chankya AI.' }

export default function Page() {
  return <section className="py-24"><div className="mx-auto max-w-4xl px-5 text-center"><div className="mx-auto grid h-20 w-20 place-items-center rounded-full bg-[#10213c] text-2xl font-bold text-white">CA</div><p className="mt-8 text-xs font-bold uppercase tracking-[.2em] text-[#b68a35]">English learning companion</p><h1 className="mt-4 text-5xl font-bold tracking-tight text-[#10213c]">Chankya AI</h1><p className="mx-auto mt-6 max-w-xl text-lg leading-8 text-slate-600">Chankya is a class-aware English tutor for grammar, vocabulary, reading, and writing. Student access is protected and remains disabled until the required parental-consent, under-18 safety, and Zero Data Retention arrangements are verified.</p><Link href="/login?next=/dashboard/chankya" className="mt-8 inline-flex rounded-full bg-[#183b32] px-6 py-3 font-bold text-white">Student sign in</Link></div></section>
}
