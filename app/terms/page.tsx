import type { Metadata } from 'next'
import { PublicShell } from '@/components/public-shell'

export const metadata: Metadata = { title: 'Terms of Use', description: 'Draft terms of use for Deepak English Classes.' }

export default function Page() {
  return (
    <PublicShell>
      <article className="mx-auto max-w-3xl px-5 py-24">
        <p className="section-kicker">Draft for legal review</p>
        <h1 className="section-title">Terms of Use</h1>
        <div className="body-copy mt-8 grid gap-5">
          <p>
            These draft terms describe how the website should be used. They are not
            finalized legal terms and require review before production release.
          </p>
          <p>
            Account holders must provide accurate information and keep sign-in
            credentials secure. Institute staff may suspend or restrict access for
            safeguarding, security, or operational reasons.
          </p>
          <p>
            No admission, enrollment, fee, schedule, qualification, or learning result
            is guaranteed by a website enquiry alone. Confirmed educational services
            require institute approval and applicable written terms.
          </p>
          <p>
            Before launch, publish approved rules for course access, acceptable use,
            student conduct, cancellations, refunds, intellectual property, disputes,
            disclaimers, and limitations of liability.
          </p>
        </div>
      </article>
    </PublicShell>
  )
}
