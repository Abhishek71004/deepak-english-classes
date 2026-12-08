import 'server-only'
import { createClient, type SupabaseClient } from '@supabase/supabase-js'

export function createChankyaAdminSupabase() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL
  const serviceKey = process.env.SUPABASE_SECRET_KEY
    || process.env.SUPABASE_SERVICE_ROLE_KEY
  if (!url || !serviceKey) return null

  return createClient(url, serviceKey, {
    auth: { autoRefreshToken: false, persistSession: false },
  })
}

export async function hasChankyaAccessGrant(admin: SupabaseClient | null, userId: string) {
  if (!admin) throw new Error('Chankya access-grant storage is not configured.')
  const { data, error } = await admin
    .from('chankya_access_grants')
    .select('user_id')
    .eq('user_id', userId)
    .maybeSingle()

  if (error) throw new Error('Could not verify Chankya account approval.')
  return Boolean(data)
}
