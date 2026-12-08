import type { Metadata } from 'next'
import { redirect } from 'next/navigation'
import { createServerSupabase } from '@/lib/supabase/server'
import { isChankyaEnabled } from '@/lib/chankya/config'
import { getChankyaProfile, isEligibleChankyaStudent } from '@/lib/chankya/profile'
import { createChankyaAdminSupabase, hasChankyaAccessGrant } from '@/lib/chankya/access'
import { ChankyaChat } from '@/components/chankya-chat'

export const metadata: Metadata = {
  title: 'Chankya AI',
  robots: { index: false, follow: false },
}

export default async function Page() {
  const supabase = await createServerSupabase()
  if (!supabase) redirect('/login?error=configuration')

  const { data: { user }, error: authError } = await supabase.auth.getUser()
  if (authError) {
    console.error('[Chankya] Authentication lookup failed.')
    redirect('/login?error=configuration')
  }
  if (!user) redirect('/login?next=/dashboard/chankya')

  let profile
  try {
    profile = await getChankyaProfile(supabase, user.id)
  } catch {
    console.error('[Chankya] Student profile lookup failed.')
    redirect('/profile?error=profile')
  }
  if (!isEligibleChankyaStudent(profile)) redirect('/profile?error=account_status')

  let accessApproved = false
  try {
    accessApproved = await hasChankyaAccessGrant(createChankyaAdminSupabase(), user.id)
  } catch {
    console.error('[Chankya] Account access approval lookup failed.')
  }

  return (
    <ChankyaChat
      classLevel={profile.class_level}
      preferredLanguage={profile.preferred_language}
      enabled={accessApproved && isChankyaEnabled()}
      accessApproved={accessApproved}
    />
  )
}
