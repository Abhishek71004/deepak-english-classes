import Link from 'next/link'
import { siteConfig } from '@/lib/config'

export function SiteFooter() {
  return (
    <footer className="border-t border-slate-200 bg-[#10213c] text-slate-300">
      <div className="mx-auto grid max-w-7xl gap-10 px-5 py-14 md:grid-cols-4 lg:px-8">
        <div><div className="mb-4 flex items-center gap-3"><span className="grid h-10 w-10 place-items-center rounded-full bg-white text-xs font-bold text-[#10213c]">DEC</span><strong className="text-white">Deepak English Classes</strong></div><p className="text-sm leading-7">Learn English. Build Confidence. Shape Your Future.</p></div>
        <div><h3 className="mb-4 text-sm font-bold text-white">Explore</h3><div className="grid gap-3 text-sm"><Link href="/about">About us</Link><Link href="/courses">Courses</Link><Link href="/faculty">Faculty</Link></div></div>
        <div><h3 className="mb-4 text-sm font-bold text-white">Student access</h3><div className="grid gap-3 text-sm"><Link href="/login">Sign in</Link><Link href="/signup">Create account</Link><Link href="/chankya">Chankya AI</Link></div></div>
        <div><h3 className="mb-4 text-sm font-bold text-white">Contact</h3>{siteConfig.address && <p className="mb-2 text-sm">{siteConfig.address}</p>}{siteConfig.phone && <a className="mb-2 block text-sm" href={`tel:${siteConfig.phone}`}>{siteConfig.phone}</a>}{siteConfig.email && <a className="block text-sm" href={`mailto:${siteConfig.email}`}>{siteConfig.email}</a>}{!siteConfig.address && !siteConfig.phone && !siteConfig.email && <p className="text-sm">Contact details are not yet configured.</p>}</div>
      </div>
      <div className="border-t border-white/10"><div className="mx-auto flex max-w-7xl flex-col gap-2 px-5 py-6 text-xs text-slate-400 sm:flex-row sm:justify-between lg:px-8"><span>© 2026 Deepak English Classes</span><div className="flex gap-5"><Link href="/privacy">Privacy</Link><Link href="/terms">Terms</Link></div></div></div>
    </footer>
  )
}
