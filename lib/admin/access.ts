import { createAdminSupabase } from '@/lib/supabase/admin'
import { createServerSupabase, isAuthSessionMissingError } from '@/lib/supabase/server'

export type AdminAccess =
  | { ok: true; userId: string; supabase: NonNullable<ReturnType<typeof createAdminSupabase>> }
  | { ok: false; reason: 'configuration' | 'unauthenticated' | 'forbidden' | 'unavailable' }

export async function getAdminAccess(): Promise<AdminAccess> {
  const sessionSupabase = await createServerSupabase()
  if (!sessionSupabase) return { ok: false, reason: 'configuration' }

  const { data: { user }, error: authError } = await sessionSupabase.auth.getUser()
  if (authError && !isAuthSessionMissingError(authError)) {
    console.error('Admin authentication check failed', authError.code)
    return { ok: false, reason: 'unavailable' }
  }
  if (!user) return { ok: false, reason: 'unauthenticated' }

  const { data: profile, error: profileError } = await sessionSupabase
    .from('profiles')
    .select('role')
    .eq('id', user.id)
    .maybeSingle()

  if (profileError) {
    console.error('Admin role lookup failed', profileError.code)
    return { ok: false, reason: 'unavailable' }
  }
  if (profile?.role !== 'admin') return { ok: false, reason: 'forbidden' }

  const supabase = createAdminSupabase()
  if (!supabase) return { ok: false, reason: 'configuration' }

  return { ok: true, userId: user.id, supabase }
}
