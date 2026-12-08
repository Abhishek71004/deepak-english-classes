import type { Metadata } from 'next'
import { PublicShell } from '@/components/public-shell'

export const metadata: Metadata = { title: 'Privacy Policy', description: 'Draft privacy policy for Deepak English Classes.' }

export default function Page() {
  return (
    <PublicShell>
      <article className="mx-auto max-w-3xl px-5 py-24">
        <p className="section-kicker">Draft for legal review</p>
        <h1 className="section-title">Privacy Policy</h1>
        <div className="body-copy mt-8 grid gap-5">
          <p>
            This draft explains the intended handling of admission enquiries and
            student account information. It is not final legal advice or a
            representation of legal compliance.
          </p>
          <p>
            The admission form collects guardian name, phone number, optional
            email, student class, education board, an optional message, and
            consent timestamp. These details should be retained only for admission
            follow-up and managed by authorized institute staff.
          </p>
          <p>
            Student accounts may collect a display name, class, education board,
            explanation-language preference, role, account status, and timestamps.
            Direct profile field changes are restricted to authorized profile
            fields; roles and account approval status are not available for
            student self-management.
          </p>
          <p>
            If Chankya AI is enabled after the required safeguards are configured,
            student questions and tutor answers are stored in the student’s
            account-owned conversation history. A safety moderation service and
            the configured AI provider process the question and generated answer.
            The OpenAI Responses API request sets storage off, but this alone is
            not a Zero Data Retention agreement and does not establish a retention
            period for database conversations.
          </p>
          <p>
            Before production release, the institute must confirm retention
            periods, lawful basis or consent requirements, guardian verification,
            privacy-rights contacts, AI-provider and moderation subprocessors,
            data location, formal Zero Data Retention arrangements, incident
            handling, conversation deletion procedures, and an accurate
            data-controller identity.
          </p>
        </div>
      </article>
    </PublicShell>
  )
}
