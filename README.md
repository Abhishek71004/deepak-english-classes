 # Deepak English Classes — Sprint 2, Checkpoint 1

A Next.js 16 and Supabase application for the public institute website, admissions enquiries, student authentication, onboarding, and protected student profiles.

## Features

- Public website for Classes 6–12
- Required public pages and responsive mobile navigation
- Courses grouped for Classes 6–8, 9–10, and 11–12
- Admission validation, honeypot, duplicate prevention, and server-side submission
- Supabase email/password authentication and password recovery
- Student, role, onboarding, and account-status protections
- Dashboard and profile preferences
- Class-aware Chankya AI chat with persistent conversations and moderated Responses API requests
- Chankya AI remains disabled until its parental-consent, under-18 safety, and formal Zero Data Retention gates are explicitly configured
- Sitemap, robots, metadata, not-found and error screens
- Draft privacy and terms pages

## Run locally

```powershell
npm install
Copy-Item .env.example .env.local
npm run dev
```

Open `http://localhost:3000`. Public pages work without Supabase credentials. Authentication and data operations require configuration.

## Environment

| Variable                        | Required            | Purpose                                   |
| ------------------------------- | ------------------- | ----------------------------------------- |
| `NEXT_PUBLIC_SUPABASE_URL`      | Authentication/data | Supabase project URL                      |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Authentication/data | Public publishable/anon key               |
| `SUPABASE_SECRET_KEY`           | Admissions and Chankya AI | Preferred server-only Supabase secret key |
| `SUPABASE_SERVICE_ROLE_KEY`     | Legacy backend fallback   | Legacy server-only key; never expose publicly |
| `OPENAI_API_KEY`                | Chankya AI          | Server-only OpenAI key                    |
| `OPENAI_MODEL`                  | Chankya AI          | Responses API model name                  |
| `CHANKYA_AI_ENABLED`            | Chankya AI          | Must be `true` to enable API requests     |
| `CHANKYA_AI_PARENTAL_CONSENT_CONFIGURED` | Chankya AI | Must remain `false` until verified        |
| `CHANKYA_AI_UNDER18_SAFEGUARDS_CONFIGURED` | Chankya AI | Must remain `false` until verified        |
| `CHANKYA_AI_ZERO_DATA_RETENTION_CONFIGURED` | Chankya AI | Must remain `false` until formal ZDR setup |
| `NEXT_PUBLIC_SITE_URL`          | Production          | Canonical public URL                      |
| `NEXT_PUBLIC_CONTACT_EMAIL`     | No                  | Public email                              |
| `NEXT_PUBLIC_CONTACT_PHONE`     | No                  | Public phone/WhatsApp                     |
| `NEXT_PUBLIC_CONTACT_ADDRESS`   | No                  | Public institute address                  |

## Supabase setup

1. Create a Supabase project.
2. Enable Email/password authentication.
3. Run `supabase/migrations/202611210001_sprint1.sql`.
4. Run `supabase/migrations/202612080001_admin_review.sql`.
5. Run `supabase/migrations/202612080002_profile_permissions.sql` to grant students the profile access required for onboarding and profile updates.
6. Run `supabase/migrations/202612080003_server_role_permissions.sql` to grant the server-only role the table permissions required by admissions and staff review.
7. Add the Supabase URL and publishable/anon key to `.env.local`. Add `SUPABASE_SECRET_KEY` only to `.env.local` and Vercel server environment variables. For a legacy project, `SUPABASE_SERVICE_ROLE_KEY` is also supported. Never use a `NEXT_PUBLIC_` name for a secret.
8. Add `http://localhost:3000/auth/callback` and production callback URLs to Supabase redirects.
9. Configure email-confirmation and password-recovery templates.
10. In Supabase **Authentication → Users**, add the institute staff user and confirm its email. In the Supabase SQL Editor, run `select public.bootstrap_first_admin('staff@example.com');` with that account's email. This one-time function is executable only by the database owner and only succeeds before an admin exists.

Every new account defaults to `student` and `pending_review`. The protected `/admin` page lets the first administrator review admissions and activate or suspend student accounts. Ordinary students cannot change their role or account status. The Chankya migration (`supabase/migrations/202611230001_chankya_chat.sql`) is only needed in the later AI phase; keep the AI disabled until its safety requirements are met.

## Database

- `profiles`: display name, email, role, class, board, language, account status, onboarding state, timestamps
- `admission_enquiries`: guardian, phone, optional email, class, board, message, consent, status, timestamps
- RLS protects profile ownership and privileged fields
- Admission tables have no public anonymous or ordinary authenticated insert policy
- A server-only route validates and inserts admission enquiries
- Profile trigger and trigger-based privilege preservation protect role/status fields

## Protected routes

- `/admin` (staff only)
- `/onboarding`
- `/dashboard`
- `/dashboard/profile`
- `/dashboard/chankya`
- `/profile`

Next.js 16 `proxy.ts` performs an optimistic session redirect. Layouts and pages independently verify the Supabase user, profile, onboarding fields, and account status.

After sign-in, administrators go to `/admin`. Students are directed to onboarding or account approval when needed, then to `/dashboard`.

Required auth aliases include `/auth/login`, `/auth/sign-up`, `/auth/forgot-password`, and `/auth/reset-password`.

## Verification

```powershell
npm run lint
npx tsc --noEmit
npm test
npm run build
npm run dev
```

## Vercel deployment

Configure public variables and a server-only `SUPABASE_SECRET_KEY` (or legacy `SUPABASE_SERVICE_ROLE_KEY`) in Vercel. Set `NEXT_PUBLIC_SITE_URL` to the production origin and configure matching callback/redirect URLs in Supabase.

## Database verification

In the Supabase SQL Editor, verify the main tables:

```sql
SELECT table_name
FROM information_schema.tables
WHERE table_schema = 'public'
  AND table_name IN (
    'profiles',
    'admission_enquiries',
    'chat_conversations',
    'chat_messages',
    'chankya_daily_usage'
  )
ORDER BY table_name;
```

Verify the profile defaults and RLS state:

```sql
SELECT column_name, column_default, data_type
FROM information_schema.columns
WHERE table_schema = 'public'
  AND table_name = 'profiles'
  AND column_name IN ('role', 'account_status');

SELECT tablename, rowsecurity
FROM pg_tables
WHERE schemaname = 'public'
  AND tablename IN (
    'profiles',
    'chat_conversations',
    'chat_messages'
  );
```

## Manual setup required

- Live Supabase project credentials
- Apply the Sprint 1, admin-review, profile-permissions, and server-role-permissions migrations in Supabase
- Create and verify the first staff account, then bootstrap it as admin
- Email confirmation and recovery settings
- Institute guardian-verification operations
- Distributed admission limiter such as Redis or Supabase/edge infrastructure
- Production anti-bot service if higher abuse protection is required
- Verified institute contact details and address
- Verified faculty profile information
- Legal review of privacy and terms pages

The included admission limiter is intentionally an in-process fallback. It is not a complete production serverless limiter.

## Known limitations

- Live Supabase operations could not be verified without credentials.
- Guardian acknowledgment is not legal parental-consent verification.
- Contact, faculty, schedule, fee, and achievement information remains unpublished until confirmed.
- Chankya remains unavailable until all required safety gates are enabled after verification.

## Sprint 2, Checkpoint 1

The checkpoint includes an authenticated, approved-student-only chat route, class/board/language-specific tutoring instructions, OpenAI Responses API calls with `store: false`, input/output moderation, persisted owner-scoped conversations, and an atomic per-user daily quota. Each account also requires a server-managed access grant; students cannot grant access to themselves. Authenticated clients can insert only `user` messages; trusted assistant messages are written server-side using the service-role key. Conversation history is bounded in model requests and database reads.

The chat is intentionally disabled by default. Do not set its enable/safety flags to `true` until the institute has verified and configured parental consent, applicable under-18 protections and OpenAI safeguards, and formal Zero Data Retention arrangements. Only after that, an authorized administrator must create per-account grants using `verified_guardian_consent` or `approved_adult_test` with an approval reference. No student self-service grant path is provided. `store: false` is not a substitute for ZDR. The privacy policy remains a draft and requires legal review, including the retention/deletion policy for saved Supabase conversations.
