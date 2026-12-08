'use client'

import Link from 'next/link'
import Image from 'next/image'
import { Menu, X } from 'lucide-react'
import { useState } from 'react'

const links = [
  ['Home', '/'], ['About', '/about'], ['Courses', '/courses'],
  ['Admissions', '/admissions'], ['Contact', '/contact'],
]

export function SiteHeader() {
  const [open, setOpen] = useState(false)
  return (
    <header className="sticky top-0 z-50 border-b border-slate-200/70 bg-white/95 backdrop-blur-xl">
      <div className="mx-auto flex h-20 max-w-7xl items-center justify-between px-5 lg:px-8">
        <Link href="/" className="flex items-center gap-3" aria-label="Deepak English Classes home" onClick={() => setOpen(false)}>
          <Image src="/school-logo.jpg" alt="Deepak English Classes" width={48} height={48} className="h-11 w-11 rounded-full object-cover" />
          <span className="text-[15px] font-bold leading-tight text-[#10213c]">Deepak English<br /><span className="font-medium text-slate-500">Classes</span></span>
        </Link>
        <nav className="hidden items-center gap-7 lg:flex" aria-label="Primary navigation">{links.map(([label, href]) => <Link key={href} href={href} className="text-sm font-semibold text-slate-700 hover:text-[#306fe8]">{label}</Link>)}</nav>
        <div className="hidden items-center gap-2 sm:flex"><Link href="/login" className="rounded-full px-3 py-2.5 text-sm font-bold text-[#10213c]">Student Login</Link><Link href="/login?next=/admin" className="rounded-full border border-[#183b32]/20 px-3 py-2.5 text-sm font-bold text-[#183b32]">Admin Login</Link><Link href="/admissions" className="rounded-full bg-[#306fe8] px-4 py-3 text-sm font-bold text-white">Enroll Now</Link></div>
        <button type="button" aria-label={open ? 'Close navigation menu' : 'Open navigation menu'} aria-expanded={open} onClick={() => setOpen((value) => !value)} className="grid h-11 w-11 place-items-center rounded-full border border-slate-200 text-[#10213c] sm:hidden">{open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}</button>
      </div>
      {open && <nav className="grid border-t border-slate-100 bg-white px-5 py-4 sm:hidden" aria-label="Mobile navigation">{links.map(([label, href]) => <Link key={href} href={href} onClick={() => setOpen(false)} className="border-b border-slate-100 py-3 text-sm font-bold text-[#10213c]">{label}</Link>)}<Link href="/login" onClick={() => setOpen(false)} className="border-b border-slate-100 py-3 text-sm font-bold text-[#10213c]">Student Login</Link><Link href="/login?next=/admin" onClick={() => setOpen(false)} className="py-3 text-sm font-bold text-[#183b32]">Admin Login</Link><Link href="/admissions" onClick={() => setOpen(false)} className="mt-2 rounded-full bg-[#306fe8] px-5 py-3 text-center text-sm font-bold text-white">Enroll Now</Link></nav>}
    </header>
  )
}
