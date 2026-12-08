import assert from 'node:assert/strict'
import { readFileSync, existsSync } from 'node:fs'

const requiredRoutes = [
  'app/(public)/page.tsx', 'app/(public)/about/page.tsx', 'app/(public)/courses/page.tsx',
  'app/admissions/page.tsx', 'app/contact/page.tsx', 'app/privacy/page.tsx', 'app/terms/page.tsx',
  'app/login/page.tsx', 'app/signup/page.tsx', 'app/forgot-password/page.tsx', 'app/reset-password/page.tsx',
  'app/onboarding/page.tsx', 'app/dashboard/page.tsx', 'app/dashboard/profile/page.tsx',
  'app/dashboard/chankya/page.tsx', 'app/admin/page.tsx', 'app/api/admin/route.ts',
  'app/api/ai/chat/route.ts', 'app/api/ai/conversations/route.ts', 'proxy.ts',
]

for (const route of requiredRoutes) assert.ok(existsSync(route), `${route} exists`)

const homepage = readFileSync('app/(public)/page.tsx', 'utf8')
assert.match(homepage, /Master English/, 'homepage has primary brand copy')
assert.match(homepage, /Meet Chankya — your class-aware learning companion/, 'homepage introduces Chankya')
assert.match(homepage, /Student sign in/, 'homepage links students to Chankya')

const siteHeader = readFileSync('components/site-header.tsx', 'utf8')
assert.match(siteHeader, /Admin Login/, 'public navigation provides an admin login button')
assert.match(siteHeader, /login\?next=\/admin/, 'admin login button routes to staff review')

const migration = readFileSync('supabase/migrations/202611210001_sprint1.sql', 'utf8')
assert.match(migration, /pending_review/, 'new accounts have restricted default status')
assert.match(migration, /role text not null default 'student'/, 'new profiles default to student role')
assert.match(migration, /enable row level security/, 'RLS is enabled')
assert.match(migration, /preserve_profile_privileges/, 'privileged profile fields are protected')
assert.doesNotMatch(migration, /admission_enquiries.*for insert/i, 'ordinary users are not granted admission enquiry insert access')

const adminMigration = readFileSync('supabase/migrations/202612080001_admin_review.sql', 'utf8')
assert.match(adminMigration, /auth\.role\(\).*service_role/, 'server-authorized status updates preserve trusted admin changes')
assert.match(adminMigration, /bootstrap_first_admin/, 'the first administrator has a controlled bootstrap path')
assert.match(adminMigration, /grant execute on function public\.bootstrap_first_admin\(text\) to postgres/i, 'only the database owner can bootstrap the first admin')

const profilePermissions = readFileSync('supabase/migrations/202612080002_profile_permissions.sql', 'utf8')
assert.match(profilePermissions, /grant select on table public\.profiles to authenticated/i, 'authenticated users can read profiles subject to RLS')
assert.match(profilePermissions, /grant update\s*\([\s\S]*on table public\.profiles to authenticated/i, 'profile updates are limited to student-editable columns')

const serverRolePermissions = readFileSync('supabase/migrations/202612080003_server_role_permissions.sql', 'utf8')
assert.match(serverRolePermissions, /grant select, insert, update[\s\S]*admission_enquiries[\s\S]*to service_role/i, 'server routes can read, insert, and update admission enquiries')
assert.match(serverRolePermissions, /grant select, update[\s\S]*profiles[\s\S]*to service_role/i, 'staff routes can read and update profiles')

const admissionApi = readFileSync('app/api/admissions/route.ts', 'utf8')
assert.match(admissionApi, /SUPABASE_SERVICE_ROLE_KEY/, 'admission storage uses server-only credentials')
assert.match(admissionApi, /Too many enquiries/, 'admission endpoint includes abuse throttling')
assert.match(admissionApi, /duplicate/, 'admission endpoint rejects recent duplicates')

const callback = readFileSync('app/auth/callback/route.ts', 'utf8')
assert.match(callback, /isSafeInternalPath/, 'auth callback validates redirect targets')

const proxy = readFileSync('proxy.ts', 'utf8')
assert.ok(proxy.includes('/dashboard/:path*'), 'proxy protects dashboard routes')

const chatMigration = readFileSync('supabase/migrations/202611230001_chankya_chat.sql', 'utf8')
assert.match(chatMigration, /enable row level security/i, 'Chankya tables use row-level security')
assert.match(chatMigration, /role = 'user'/, 'authenticated users can insert only student messages')
assert.match(chatMigration, /consume_chankya_daily_quota/, 'daily quota is persisted in Supabase')
assert.match(chatMigration, /chankya_access_grants/, 'Chankya requires a server-managed account grant')

const nextConfig = readFileSync('next.config.ts', 'utf8')
assert.match(nextConfig, /\/auth\/login/, 'required auth login alias exists')
assert.match(nextConfig, /\/auth\/sign-up/, 'required auth signup alias exists')

const sitemap = readFileSync('app/sitemap.ts', 'utf8')
assert.match(sitemap, /\/contact/, 'contact route is indexed')

for (const file of ['components/profile-form.tsx', 'components/site-footer.tsx', 'app/(public)/chankya/page.tsx']) {
  const text = readFileSync(file, 'utf8')
  assert.doesNotMatch(text, /Â|â€|â€¦|â†’/, `${file} has no known encoding defects`)
}

console.log('Project smoke tests passed')

