import type { Metadata } from 'next'
import Link from 'next/link'
import { ArrowRight, BookOpen, BrainCircuit, CheckCircle2, ClipboardCheck, GraduationCap, MessageCircle } from 'lucide-react'

export const metadata: Metadata = {
  title: 'English Learning for Classes 6–12',
  description: 'Structured English grammar, vocabulary, reading, writing, and communication learning for Classes 6–12.',
}

const classes = [
  { icon: BookOpen, title: 'Classes 6–8', subtitle: 'English Foundations', text: 'Build grammar, vocabulary, sentence formation, reading, and creative writing fundamentals.', areas: ['Grammar fundamentals', 'Vocabulary', 'Creative writing'] },
  { icon: ClipboardCheck, title: 'Classes 9–10', subtitle: 'School & Board Exam Preparation', text: 'Strengthen composition, literature understanding, comprehension, and exam-oriented practice.', areas: ['Grammar & composition', 'Literature', 'Exam practice'] },
  { icon: GraduationCap, title: 'Classes 11–12', subtitle: 'Advanced English Learning', text: 'Develop advanced reading, formal writing, literature analysis, and communication skills.', areas: ['Literature analysis', 'Formal writing', 'Communication'] },
]

export default function HomePage() {
  return (
    <>
      <section className="relative overflow-hidden bg-[#f3f6fb]">
        <div className="mx-auto grid min-h-[650px] max-w-7xl items-center gap-12 px-5 py-16 lg:grid-cols-[1.1fr_.9fr] lg:px-8">
          <div>
            <div className="mb-7 inline-flex items-center gap-2 rounded-full border border-[#306fe8]/15 bg-white px-4 py-2 text-xs font-bold uppercase tracking-[.16em] text-[#306fe8]"><span className="h-2 w-2 rounded-full bg-[#e8b04d]" /> Classes 6–12</div>
            <h1 className="max-w-3xl text-5xl font-bold leading-[1.02] tracking-[-.04em] text-[#10213c] sm:text-6xl lg:text-[72px]">Master English with <span className="text-[#306fe8]">Deepak English Classes</span></h1>
            <p className="mt-7 max-w-2xl text-lg leading-8 text-slate-600">Build strong grammar, vocabulary, reading, writing, and communication skills with structured learning for Classes 6–12.</p>
            <div className="mt-9 flex flex-wrap gap-3"><Link href="/courses" className="inline-flex items-center gap-2 rounded-full bg-[#306fe8] px-6 py-4 font-bold text-white shadow-lg shadow-[#306fe8]/20">Explore Courses <ArrowRight className="h-4 w-4" /></Link><Link href="/admissions" className="inline-flex items-center gap-2 rounded-full border border-[#10213c]/15 bg-white px-6 py-4 font-bold text-[#10213c]">Apply for Admission</Link></div>
          </div>
          <div className="relative mx-auto h-[440px] w-full max-w-[480px]">
            <div className="absolute inset-6 rounded-[48px] bg-[#10213c]" />
            <div className="absolute left-1/2 top-12 h-72 w-72 -translate-x-1/2 rounded-[36px] bg-white p-8 shadow-2xl"><div className="grid h-14 w-14 place-items-center rounded-2xl bg-[#306fe8]/10"><BookOpen className="h-8 w-8 text-[#306fe8]" /></div><p className="mt-8 text-xs font-bold uppercase tracking-[.16em] text-[#e8b04d]">Daily learning</p><p className="mt-3 text-2xl font-bold text-[#10213c]">Read. Write. Speak.</p><div className="mt-5 h-2 rounded-full bg-slate-100"><div className="h-2 w-3/4 rounded-full bg-[#306fe8]" /></div></div>
            <div className="absolute bottom-5 left-0 rounded-2xl border border-white bg-white p-4 shadow-xl"><div className="flex items-center gap-3"><CheckCircle2 className="h-6 w-6 text-[#306fe8]" /><span className="text-sm font-bold text-[#10213c]">Concept-based learning</span></div></div>
            <div className="absolute bottom-16 right-0 rounded-2xl border border-white bg-white p-4 shadow-xl"><div className="flex items-center gap-3"><MessageCircle className="h-6 w-6 text-[#e8b04d]" /><span className="text-sm font-bold text-[#10213c]">Practice with confidence</span></div></div>
          </div>
        </div>
      </section>

      <section className="py-20 sm:py-24"><div className="mx-auto max-w-7xl px-5 lg:px-8"><p className="section-kicker">Courses for every stage</p><h2 className="section-title">A clear learning path for Classes 6–12</h2><div className="mt-12 grid gap-5 md:grid-cols-3">{classes.map(({ icon: Icon, title, subtitle, text, areas }) => <article key={title} className="rounded-[28px] border border-slate-200 bg-white p-7 shadow-sm transition hover:-translate-y-1 hover:shadow-xl"><div className="grid h-12 w-12 place-items-center rounded-2xl bg-[#306fe8]/10"><Icon className="h-6 w-6 text-[#306fe8]" /></div><p className="mt-6 text-xs font-bold uppercase tracking-[.14em] text-[#e8b04d]">{title}</p><h3 className="mt-2 text-2xl font-bold text-[#10213c]">{subtitle}</h3><p className="mt-3 leading-7 text-slate-600">{text}</p><ul className="mt-5 grid gap-2 text-sm text-slate-600">{areas.map((area) => <li key={area} className="flex items-center gap-2"><CheckCircle2 className="h-4 w-4 text-[#306fe8]" />{area}</li>)}</ul><Link href="/courses" className="mt-6 inline-flex items-center gap-2 text-sm font-bold text-[#306fe8]">Explore course <ArrowRight className="h-4 w-4" /></Link></article>)}</div></div></section>

      <section className="bg-white py-20"><div className="mx-auto max-w-7xl px-5 lg:px-8"><div className="grid gap-10 lg:grid-cols-[.75fr_1.25fr]"><div><p className="section-kicker">Why choose us</p><h2 className="mt-3 text-4xl font-bold tracking-tight text-[#10213c]">Learning that builds understanding and confidence</h2></div><div className="grid gap-4 sm:grid-cols-2">{['Concept-based learning','Grammar and vocabulary development','Reading and writing improvement','Regular practice and assessments','Personalized guidance','Student-focused teaching'].map((item) => <div key={item} className="flex items-center gap-3 rounded-2xl border border-slate-200 p-5 text-sm font-bold text-[#10213c]"><CheckCircle2 className="h-5 w-5 shrink-0 text-[#306fe8]" />{item}</div>)}</div></div></div></section>

      <section className="bg-[#10213c] py-20 text-white"><div className="mx-auto grid max-w-7xl gap-10 px-5 lg:grid-cols-2 lg:px-8"><div><p className="text-xs font-bold uppercase tracking-[.18em] text-[#e8b04d]">Chankya AI · Student English tutor</p><h2 className="mt-4 text-4xl font-bold sm:text-5xl">Meet Chankya — your class-aware learning companion</h2></div><div className="rounded-[28px] border border-white/10 bg-white/5 p-7"><BrainCircuit className="h-9 w-9 text-[#e8b04d]" /><p className="mt-5 leading-8 text-white/75">Ask English grammar and vocabulary questions and get explanations tailored to your class and preferred language. Access is protected and stays off until required student-safety arrangements are verified.</p><Link href="/login?next=/dashboard/chankya" className="mt-6 inline-flex rounded-full bg-[#e8b04d] px-5 py-3 text-sm font-bold text-[#10213c]">Student sign in</Link></div></div></section>

      <section className="py-20"><div className="mx-auto max-w-7xl px-5 lg:px-8"><p className="section-kicker">How learning works</p><h2 className="section-title">A simple, structured process</h2><div className="mt-10 grid gap-5 md:grid-cols-4">{[['1','Select a course','Choose the class group that matches the student.'],['2','Learn concepts','Use clear explanations and guided examples.'],['3','Practice regularly','Apply skills through reading, writing, and speaking tasks.'],['4','Build confidence','Receive constructive guidance and continued practice.']].map(([number,title,text]) => <article key={number} className="rounded-[24px] border border-slate-200 p-6"><span className="grid h-10 w-10 place-items-center rounded-full bg-[#10213c] text-sm font-bold text-white">{number}</span><h3 className="mt-5 font-bold text-[#10213c]">{title}</h3><p className="mt-2 text-sm leading-7 text-slate-600">{text}</p></article>)}</div></div></section>

      <section className="pb-24"><div className="mx-auto grid max-w-7xl gap-5 px-5 md:grid-cols-2 lg:px-8"><div className="rounded-[28px] bg-[#e8b04d]/15 p-8"><p className="section-kicker">Admissions</p><h2 className="mt-3 text-3xl font-bold text-[#10213c]">Ready to begin?</h2><p className="mt-3 leading-7 text-slate-600">Submit an admission enquiry and share your preferred class and board.</p><Link href="/admissions" className="mt-6 inline-flex rounded-full bg-[#10213c] px-5 py-3 text-sm font-bold text-white">Apply for Admission</Link></div><div className="rounded-[28px] border border-slate-200 p-8"><p className="section-kicker">Frequently asked</p><h2 className="mt-3 text-3xl font-bold text-[#10213c]">Need more information?</h2><p className="mt-3 leading-7 text-slate-600">Explore the courses and admissions pages, or contact the institute using configured details.</p><Link href="/contact" className="mt-6 inline-flex rounded-full border border-[#10213c]/20 px-5 py-3 text-sm font-bold text-[#10213c]">Contact the institute</Link></div></div></section>
    </>
  )
}

