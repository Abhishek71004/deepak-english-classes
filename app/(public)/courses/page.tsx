import type { Metadata } from 'next'
import Link from 'next/link'

export const metadata: Metadata = { title: 'Courses for Classes 6–12', description: 'English learning courses for Classes 6–12.' }

const groups = [
  { title: 'Classes 6–8', course: 'English Foundations', description: 'Build dependable English fundamentals through clear instruction and regular practice.', outcomes: ['Grammar fundamentals', 'Vocabulary building', 'Reading comprehension', 'Sentence formation', 'Creative writing'] },
  { title: 'Classes 9–10', course: 'School & Board Exam Preparation', description: 'Strengthen school English through literature, composition, comprehension, and practice.', outcomes: ['Grammar and composition', 'Reading comprehension', 'Literature understanding', 'Writing skills', 'Exam-oriented practice'] },
  { title: 'Classes 11–12', course: 'Advanced English Learning', description: 'Develop advanced reading, analysis, formal writing, and communication for senior school English.', outcomes: ['Advanced reading comprehension', 'Literature analysis', 'Formal writing', 'Advanced communication', 'Examination preparation'] },
]

export default function Page() {
  return <section className="py-20 sm:py-24"><div className="mx-auto max-w-7xl px-5 lg:px-8"><p className="section-kicker">Courses</p><h1 className="section-title">English learning by class stage</h1><p className="mt-5 max-w-2xl text-lg leading-8 text-slate-600">Structured learning for Classes 6–12, with clear learning outcomes and no invented fees or schedules.</p><div className="mt-12 grid gap-6 lg:grid-cols-3">{groups.map((group) => <article key={group.title} className="flex flex-col rounded-[28px] border border-slate-200 bg-white p-7 shadow-sm"><p className="text-xs font-bold uppercase tracking-[.16em] text-[#306fe8]">{group.title}</p><h2 className="mt-3 text-2xl font-bold text-[#10213c]">{group.course}</h2><p className="mt-3 leading-7 text-slate-600">{group.description}</p><h3 className="mt-6 text-sm font-bold text-[#10213c]">Learning outcomes</h3><ul className="mt-3 grid gap-2 text-sm text-slate-600">{group.outcomes.map((outcome) => <li key={outcome}>• {outcome}</li>)}</ul><Link href="/admissions" className="mt-7 inline-flex justify-center rounded-full bg-[#10213c] px-5 py-3 text-sm font-bold text-white">Apply Now</Link></article>)}</div></div></section>
}

