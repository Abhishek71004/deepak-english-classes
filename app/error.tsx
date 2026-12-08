'use client'

export default function ErrorPage({ retry }: { retry: () => void }) {
  return (
    <main className="grid min-h-screen place-items-center bg-[#f3f6fb] px-5 text-center">
      <div className="max-w-md rounded-[28px] bg-white p-8 shadow-lg">
        <p className="section-kicker">Something went wrong</p>
        <h1 className="mt-3 text-3xl font-bold text-[#10213c]">We could not display this page</h1>
        <p className="mt-4 leading-7 text-slate-600">Please try again. If the problem continues, use another page or contact the institute.</p>
        <button onClick={retry} className="mt-6 rounded-full bg-[#306fe8] px-6 py-3 font-bold text-white">Try again</button>
      </div>
    </main>
  )
}
