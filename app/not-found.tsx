import Link from 'next/link'

export default function NotFound() {
  return (
    <main className="grid min-h-screen place-items-center bg-[#f3f6fb] px-5 text-center">
      <div className="max-w-md">
        <p className="section-kicker">404</p>
        <h1 className="mt-3 text-4xl font-bold text-[#10213c]">Page not found</h1>
        <p className="mt-4 leading-7 text-slate-600">The page may have moved or the address may be incorrect.</p>
        <Link href="/" className="mt-7 inline-flex rounded-full bg-[#306fe8] px-6 py-3 font-bold text-white">Return home</Link>
      </div>
    </main>
  )
}
